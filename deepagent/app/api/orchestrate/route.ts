import { getPurposeAgent, resetAgentState, syncAgentFilesystemMount } from "@/lib/ai/purpose-agent"

function toolOutputToString(output: unknown): string {
  if (typeof output === "string") return output
  if (output && typeof output === "object" && output !== null && "content" in output) {
    const c = (output as { content: unknown }).content
    if (typeof c === "string") return c
    if (Array.isArray(c)) {
      return c
        .map((block) => {
          if (block && typeof block === "object" && "text" in block) {
            return String((block as { text?: string }).text ?? "")
          }
          return ""
        })
        .join("")
    }
  }
  try {
    return JSON.stringify(output)
  } catch {
    return String(output)
  }
}

export const maxDuration = 60

let currentThreadId = "default"

export async function POST(req: Request) {
  const { messages, reset, model } = await req.json() as {
    messages?: { role: string; content: string }[]
    reset?: boolean
    model?: string
  }

  if (reset) {
    resetAgentState()
    currentThreadId = `thread-${Date.now()}`
    syncAgentFilesystemMount()
    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json" },
    })
  }

  const encoder = new TextEncoder()
  const stream = new TransformStream()
  const writer = stream.writable.getWriter()

  const sendEvent = async (data: Record<string, unknown>) => {
    await writer.write(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
  }

  ;(async () => {
    try {
      syncAgentFilesystemMount()

      const modelId =
        typeof model === "string" && model.trim()
          ? model
          : undefined

      const langchainMessages = (messages ?? []).map((m: { role: string; content: string }) => ({
        role: m.role === "user" ? "human" : "ai",
        content: m.content,
      }))

      const eventStream = await getPurposeAgent(modelId).streamEvents(
        { messages: langchainMessages },
        {
          configurable: { thread_id: currentThreadId },
          version: "v2",
        }
      )

      for await (const event of eventStream) {
        const runId =
          typeof (event as { run_id?: string }).run_id === "string"
            ? (event as { run_id: string }).run_id
            : undefined
        if (event.event === "on_chat_model_stream" && event.data?.chunk) {
          const chunk = event.data.chunk
          if (chunk.content) {
            const text =
              typeof chunk.content === "string"
                ? chunk.content
                : Array.isArray(chunk.content)
                  ? chunk.content
                      .filter((c: { type?: string }) => c.type === "text")
                      .map((c: { text?: string }) => c.text || "")
                      .join("")
                  : ""

            if (text) {
              await sendEvent({ type: "text", content: text })
            }
          }
        }

        if (event.event === "on_tool_start") {
          await sendEvent({
            type: "tool_start",
            toolCallId: runId ?? `tool-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            name: event.name || event.data?.name || "unknown",
            input: event.data?.input || {},
          })
        }

        if (event.event === "on_tool_end") {
          const output = event.data?.output
          const toolInput = event.data?.input
          const toolName = event.name || event.data?.name || "unknown"
          const outStr = toolOutputToString(output)
          await sendEvent({
            type: "tool_end",
            toolCallId: runId ?? "",
            name: toolName,
            output: outStr,
            input: toolInput,
          })
        }

        if (event.event === "on_tool_error") {
          await sendEvent({
            type: "tool_error",
            toolCallId: runId ?? "",
            name: event.name || "unknown",
            error: event.data?.error || "Unknown error",
          })
        }
      }

      await sendEvent({ type: "done" })
    } catch (error) {
      console.error("[Tribal Twin] Agent error:", error)
      const errorMessage = error instanceof Error ? error.message : "Unknown error"
      await sendEvent({ type: "error", message: errorMessage })
    } finally {
      await writer.close()
    }
  })()

  return new Response(stream.readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
