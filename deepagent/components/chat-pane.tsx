"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DEFAULT_ORCHESTRATOR_MODEL_ID,
  isOrchestratorModelId,
  ORCHESTRATOR_MODELS,
} from "@/lib/ai/orchestrator-models"
import { ChatMarkdown } from "@/components/chat-markdown"
import { Send, User, Check, AlertCircle, Loader2, Bot } from "lucide-react"

const ORCHESTRATOR_MODEL_STORAGE_KEY = "tribal-twin-orchestrator-model"

const MAX_JSON_UNWRAP_DEPTH = 12

function tryParseJsonString(s: string): unknown {
  const t = s.trim()
  if (t.length < 2 || (!t.startsWith("{") && !t.startsWith("["))) return s
  try {
    return JSON.parse(s) as unknown
  } catch {
    return s
  }
}

function deepUnwrapJsonStrings(value: unknown, depth = 0): unknown {
  if (depth > MAX_JSON_UNWRAP_DEPTH) return value
  if (value === null || value === undefined) return value
  if (typeof value === "string") {
    const parsed = tryParseJsonString(value)
    if (parsed !== value) return deepUnwrapJsonStrings(parsed, depth + 1)
    return value
  }
  if (Array.isArray(value)) {
    return value.map((el) => deepUnwrapJsonStrings(el, depth + 1))
  }
  if (typeof value === "object") {
    const o = value as Record<string, unknown>
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(o)) {
      out[k] = deepUnwrapJsonStrings(v, depth + 1)
    }
    return out
  }
  return value
}

const MULTILINE_TOOL_ARG_KEYS = [
  "old_string",
  "new_string",
  "content",
  "contents",
  "patch",
  "diff",
] as const

function displayMultilineToolString(s: string): string {
  if (s.includes("\n")) return s
  if (s.includes("\\n") || s.includes('\\"')) {
    return s.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\"/g, '"')
  }
  return s
}

function formatToolPayloadForDisplay(payload: unknown): string {
  try {
    const u = deepUnwrapJsonStrings(payload)
    if (u === null || u === undefined) return String(u)
    if (typeof u !== "object" || Array.isArray(u)) {
      return JSON.stringify(u, null, 2)
    }

    const o = u as Record<string, unknown>
    const extractedKeys: string[] = []
    const rest: Record<string, unknown> = {}

    for (const [k, v] of Object.entries(o)) {
      const isMultilineKey = (MULTILINE_TOOL_ARG_KEYS as readonly string[]).includes(k)
      const str = typeof v === "string" ? v : ""
      const extract =
        isMultilineKey &&
        typeof v === "string" &&
        (str.includes("\n") || str.includes("\\n") || str.length >= 80)

      if (extract) {
        extractedKeys.push(k)
      } else {
        rest[k] = v
      }
    }

    if (extractedKeys.length === 0) {
      return JSON.stringify(u, null, 2)
    }

    const orderedExtracted = [
      ...MULTILINE_TOOL_ARG_KEYS.filter((k) => extractedKeys.includes(k)),
      ...extractedKeys.filter((k) => !(MULTILINE_TOOL_ARG_KEYS as readonly string[]).includes(k)),
    ]

    const parts: string[] = []
    if (Object.keys(rest).length > 0) {
      parts.push(JSON.stringify(rest, null, 2))
    }
    for (const key of orderedExtracted) {
      const raw = o[key]
      if (typeof raw !== "string") continue
      const text = displayMultilineToolString(raw)
      const rule = "─".repeat(Math.min(56, key.length + 6))
      parts.push(`${key}:\n${rule}\n${text}`)
    }
    return parts.join("\n\n")
  } catch {
    return String(payload)
  }
}

function unwrapToolInput(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object") return {}
  const o = raw as Record<string, unknown>
  let base: unknown = o
  const inner = o.input
  if (typeof inner === "string") {
    const parsed = tryParseJsonString(inner)
    base =
      typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
        ? parsed
        : o
  } else if (inner !== undefined && typeof inner === "object" && inner !== null && !Array.isArray(inner)) {
    base = inner
  }
  const u = deepUnwrapJsonStrings(base)
  if (u !== null && typeof u === "object" && !Array.isArray(u)) {
    return u as Record<string, unknown>
  }
  return { _value: u }
}

interface ToolCall {
  id: string
  name: string
  input?: unknown
  output?: unknown
  status: "running" | "completed" | "error"
}

type AssistantSegment =
  | { type: "text"; content: string }
  | { type: "tools"; tools: ToolCall[] }

type ChatMessage =
  | { id: string; role: "user"; content: string }
  | { id: string; role: "assistant"; segments: AssistantSegment[] }

type StreamDraft = {
  segments: AssistantSegment[]
  tailText: string
  openTools: ToolCall[] | null
}

const emptyDraft = (): StreamDraft => ({
  segments: [],
  tailText: "",
  openTools: null,
})

function readStoredOrchestratorModel(): string {
  if (typeof window === "undefined") return DEFAULT_ORCHESTRATOR_MODEL_ID
  try {
    const raw = localStorage.getItem(ORCHESTRATOR_MODEL_STORAGE_KEY)
    if (raw && isOrchestratorModelId(raw)) return raw
  } catch {
    /* ignore */
  }
  return DEFAULT_ORCHESTRATOR_MODEL_ID
}

function emitWorkspaceChanged() {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent("agent-workspace-changed"))
}

function AssistantTurnContent({
  segments,
  openTools,
  tailText,
  streaming,
}: {
  segments: AssistantSegment[]
  openTools?: ToolCall[] | null
  tailText?: string
  streaming?: boolean
}) {
  const showTail = Boolean(tailText?.length || streaming)
  return (
    <div className="max-w-[min(92%,42rem)] space-y-3 rounded-xl border border-border/70 bg-muted/25 px-4 py-3.5 text-base">
      {segments.map((seg, idx) =>
        seg.type === "text" ? (
          <ChatMarkdown key={`t-${idx}`} markdown={seg.content} />
        ) : (
          <div key={`k-${idx}`} className="flex flex-col gap-1.5">
            {seg.tools.map((tool, j) => (
              <ToolCallCard key={`${tool.id}-${j}`} toolCall={tool} />
            ))}
          </div>
        )
      )}
      {openTools && openTools.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {openTools.map((tool, j) => (
            <ToolCallCard key={`${tool.id}-o-${j}`} toolCall={tool} />
          ))}
        </div>
      )}
      {showTail && (
        <div className="text-base leading-relaxed text-foreground">
          <ChatMarkdown markdown={tailText ?? ""} />
          {streaming && (
            <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-foreground/50 align-[-0.15em]" />
          )}
        </div>
      )}
    </div>
  )
}

export function ChatPane() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [streamDraft, setStreamDraft] = useState<StreamDraft>(() => emptyDraft())
  const [orchestratorModel, setOrchestratorModelState] = useState<string>(DEFAULT_ORCHESTRATOR_MODEL_ID)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setOrchestratorModelState(readStoredOrchestratorModel())
  }, [])

  useEffect(() => {
    fetch("/api/orchestrate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [], reset: true }),
    })
      .then(() => emitWorkspaceChanged())
      .catch(() => {
        /* ignore */
      })
  }, [])

  const setOrchestratorModel = useCallback((value: string) => {
    setOrchestratorModelState(value)
    try {
      localStorage.setItem(ORCHESTRATOR_MODEL_STORAGE_KEY, value)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, streamDraft])

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return

      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "user",
        content: text,
      }

      setMessages((prev) => [...prev, userMessage])
      setIsLoading(true)
      setStreamDraft(emptyDraft())

      try {
        const response = await fetch("/api/orchestrate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [
              ...messages.map((m) =>
                m.role === "user"
                  ? { role: m.role, content: m.content }
                  : {
                      role: "assistant",
                      content: m.segments
                        .filter((s): s is { type: "text"; content: string } => s.type === "text")
                        .map((s) => s.content)
                        .join("\n"),
                    }
              ),
              { role: "user", content: text },
            ],
            model: orchestratorModel,
          }),
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        const reader = response.body?.getReader()
        if (!reader) throw new Error("No response body")

        const decoder = new TextDecoder()
        let draft: StreamDraft = emptyDraft()
        const pushDraft = () => setStreamDraft({ ...draft })

        const handleSseData = (raw: Record<string, unknown>) => {
          if (raw.type === "text" && raw.content) {
            if (draft.openTools && draft.openTools.length > 0) {
              draft.segments.push({ type: "tools", tools: draft.openTools })
              draft.openTools = null
            }
            draft.tailText += String(raw.content)
            pushDraft()
          } else if (raw.type === "tool_start") {
            if (draft.tailText.trim()) {
              draft.segments.push({ type: "text", content: draft.tailText })
              draft.tailText = ""
            }
            const tool: ToolCall = {
              id: String(raw.toolCallId ?? `t-${Date.now()}`),
              name: String(raw.name ?? "unknown"),
              input: unwrapToolInput(raw.input),
              status: "running",
            }
            draft.openTools = draft.openTools ? [...draft.openTools, tool] : [tool]
            pushDraft()
          } else if (raw.type === "tool_end") {
            const out =
              typeof raw.output === "string" ? raw.output : JSON.stringify(raw.output)
            const openTools = draft.openTools
            if (openTools?.length) {
              const id = String(raw.toolCallId ?? "")
              let idx = id ? openTools.findIndex((t) => t.id === id) : -1
              if (idx < 0) {
                idx = openTools.findIndex(
                  (t) => t.status === "running" && t.name === raw.name
                )
              }
              if (idx >= 0) {
                draft.openTools = [...openTools]
                draft.openTools[idx] = { ...draft.openTools[idx], output: out, status: "completed" }
              }
            }
            pushDraft()
          } else if (raw.type === "tool_error") {
            const openTools = draft.openTools
            if (openTools?.length) {
              const id = String(raw.toolCallId ?? "")
              let idx = id ? openTools.findIndex((t) => t.id === id) : -1
              if (idx < 0) {
                idx = openTools.findIndex(
                  (t) => t.status === "running" && t.name === raw.name
                )
              }
              if (idx >= 0) {
                draft.openTools = [...openTools]
                draft.openTools[idx] = {
                  ...draft.openTools[idx],
                  output: String(raw.error ?? "error"),
                  status: "error",
                }
              }
            }
            pushDraft()
          }
        }

        let sseCarry = ""
        while (true) {
          const { done, value } = await reader.read()
          if (value) sseCarry += decoder.decode(value, { stream: true })
          if (done) sseCarry += decoder.decode()

          const parts = sseCarry.split("\n")
          if (done) {
            for (const line of parts) {
              if (!line.startsWith("data: ")) continue
              try {
                handleSseData(JSON.parse(line.slice(6)) as Record<string, unknown>)
              } catch {
                /* ignore */
              }
            }
            break
          }
          sseCarry = parts.pop() ?? ""
          for (const line of parts) {
            if (!line.startsWith("data: ")) continue
            try {
              handleSseData(JSON.parse(line.slice(6)) as Record<string, unknown>)
            } catch {
              /* ignore */
            }
          }
        }

        const segments = [...draft.segments]
        if (draft.tailText.trim()) {
          segments.push({ type: "text", content: draft.tailText })
        }
        if (draft.openTools && draft.openTools.length > 0) {
          segments.push({ type: "tools", tools: draft.openTools })
        }
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          segments,
        }
        setMessages((prev) => [...prev, assistantMessage])
        setStreamDraft(emptyDraft())
        emitWorkspaceChanged()
      } catch (error) {
        console.error("[Tribal Twin] Chat error:", error)
        const errorMessage = error instanceof Error ? error.message : "Unknown error"
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            segments: [
              {
                type: "text",
                content: `Sorry, something went wrong: ${errorMessage}. Check API keys and try again.`,
              },
            ],
          },
        ])
        setStreamDraft(emptyDraft())
      } finally {
        setIsLoading(false)
      }
    },
    [messages, isLoading, orchestratorModel]
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage(input)
    setInput("")
  }

  const hasStreamActivity =
    streamDraft.tailText.trim().length > 0 ||
    (streamDraft.openTools?.length ?? 0) > 0 ||
    streamDraft.segments.length > 0

  return (
    <div className="flex h-full flex-col border-r border-border bg-card">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="flex flex-col gap-4">
          {messages.length === 0 && !hasStreamActivity && (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <div className="flex size-16 items-center justify-center rounded-full border border-border bg-muted/30">
                <Bot className="size-8 text-foreground/80" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-tight">Tribal Twin</h3>
                <p className="text-base text-muted-foreground max-w-md leading-relaxed">
                  Paste operator transcript or tell a floor story—the agent distills it into{' '}
                  <span className="font-mono text-sm">factory_memory/</span> on disk (machines, incidents, workarounds)
                  without narrating file writes. Voice STT/TTS plugs in separately.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {[
                  "B-12 kept tripping last winter—we swapped the inverter but it was a nest near the motor housing",
                  "After lunch the line jams; we always check the sensor by the old conveyor first",
                  "Only Maria knows the filler valve workaround—here’s what she told me on Tuesday",
                ].map((suggestion) => (
                  <Button
                    key={suggestion}
                    variant="outline"
                    size="sm"
                    onClick={() => setInput(suggestion)}
                    className="text-sm"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                  message.role === "user" ? "bg-foreground" : "border border-border"
                }`}
              >
                {message.role === "user" ? (
                  <User className="size-4 text-background" />
                ) : (
                  <Bot className="size-4 opacity-90" />
                )}
              </div>
              <div
                className={`flex flex-col gap-2 ${message.role === "user" ? "max-w-[min(92%,36rem)] items-end" : "items-start"}`}
              >
                {message.role === "user" ? (
                  <div className="rounded-lg px-4 py-2.5 text-base whitespace-pre-wrap bg-foreground text-background">
                    {message.content}
                  </div>
                ) : (
                  <AssistantTurnContent segments={message.segments} />
                )}
              </div>
            </div>
          ))}

          {hasStreamActivity && (
            <div className="flex gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/15">
                <Bot className="size-4 opacity-90" />
              </div>
              <AssistantTurnContent
                segments={streamDraft.segments}
                openTools={streamDraft.openTools}
                tailText={streamDraft.tailText}
                streaming={isLoading && streamDraft.tailText.length > 0}
              />
            </div>
          )}

          {isLoading && !hasStreamActivity && (
            <div className="flex gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/15">
                <Bot className="size-4 opacity-90" />
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2.5">
                <Loader2 className="size-4 animate-spin" />
                <span className="text-base text-muted-foreground">Thinking…</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="shrink-0 border-t border-border p-4">
        <div className="flex min-w-0 items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Operator transcript or floor story…"
            className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-4 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            disabled={isLoading}
          />
          <Select value={orchestratorModel} onValueChange={setOrchestratorModel}>
            <SelectTrigger
              size="sm"
              className="h-10 w-[min(11rem,36vw)] shrink-0 gap-1 px-2.5 text-sm leading-none shadow-none [&_svg:not([class*='size-'])]:size-3.5"
              aria-label="Model"
            >
              <SelectValue placeholder="Model" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Local</SelectLabel>
                {ORCHESTRATOR_MODELS.filter((m) => m.provider === "ollama").map((m) => (
                  <SelectItem key={m.id} value={m.id} className="text-sm">
                    {m.label}
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectGroup>
                <SelectLabel>Anthropic</SelectLabel>
                {ORCHESTRATOR_MODELS.filter((m) => m.provider === "anthropic").map((m) => (
                  <SelectItem key={m.id} value={m.id} className="text-sm">
                    {m.label}
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectGroup>
                <SelectLabel>OpenAI</SelectLabel>
                {ORCHESTRATOR_MODELS.filter((m) => m.provider === "openai").map((m) => (
                  <SelectItem key={m.id} value={m.id} className="text-sm">
                    {m.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button type="submit" size="icon" className="size-11 shrink-0" disabled={isLoading || !input.trim()}>
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            <span className="sr-only">Send message</span>
          </Button>
        </div>
      </form>
    </div>
  )
}

function ToolCallCard({ toolCall }: { toolCall: ToolCall }) {
  const [expanded, setExpanded] = useState(false)

  const getToolIcon = () => {
    switch (toolCall.status) {
      case "running":
        return <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
      case "completed":
        return <Check className="size-3.5 text-foreground" />
      case "error":
        return <AlertCircle className="size-3.5 text-muted-foreground" />
      default:
        return <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
    }
  }

  const getToolLabel = () => {
    const labels: Record<string, string> = {
      write_todos: "Planning tasks",
      read_file: "Reading file",
      write_file: "Writing file",
      edit_file: "Editing file",
      task: "Subagent task",
      ls: "Listing files",
      glob: "Searching files",
      grep: "Searching content",
    }
    return labels[toolCall.name] || toolCall.name.replace(/_/g, " ")
  }

  const parseToolMessageError = (raw: string): string | null => {
    try {
      const o = JSON.parse(raw) as { kwargs?: { content?: string } }
      const c = o.kwargs?.content
      if (typeof c === "string" && c.length > 0 && c.length < 500) return c
    } catch {
      /* ignore */
    }
    return null
  }

  const getToolDetails = () => {
    if (toolCall.status === "completed" && toolCall.output) {
      try {
        const result = JSON.parse(toolCall.output as string)
        if (result.success === false && result.error) {
          return <span className="text-muted-foreground">{String(result.error)}</span>
        }
        const msgErr = parseToolMessageError(toolCall.output as string)
        if (msgErr) return <span className="text-muted-foreground/90">{msgErr}</span>
      } catch {
        const msgErr = parseToolMessageError(toolCall.output as string)
        if (msgErr) return <span className="text-muted-foreground/90">{msgErr}</span>
      }
    }
    if (toolCall.status === "running" && toolCall.input) {
      const params = toolCall.input as Record<string, unknown>
      if (params.file_path)
        return (
          <span className="font-mono text-xs text-muted-foreground/85">{String(params.file_path)}</span>
        )
      if (params.path)
        return <span className="font-mono text-muted-foreground/85">{String(params.path)}</span>
    }
    return null
  }

  const hasDetails = toolCall.input !== undefined || toolCall.output !== undefined
  const details = getToolDetails()

  return (
    <div className="overflow-hidden rounded-md bg-background/50 text-sm">
      <button
        type="button"
        onClick={() => hasDetails && setExpanded(!expanded)}
        className={`flex w-full items-center gap-2 px-2.5 py-2 text-left ${hasDetails ? "cursor-pointer hover:bg-muted/40" : ""}`}
      >
        {getToolIcon()}
        <span className="text-muted-foreground/90">{getToolLabel()}</span>
        {details != null && (
          <>
            <span className="text-muted-foreground/30">·</span>
            {details}
          </>
        )}
        {hasDetails ? <span className="ml-auto text-muted-foreground/50">{expanded ? "▼" : "▶"}</span> : null}
      </button>

      {expanded && hasDetails && (
        <div className="space-y-2 border-t border-border/60 px-2 pb-2 pt-2">
          {toolCall.input !== undefined && (
            <div>
              <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Input</div>
              <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap break-words rounded-sm bg-muted/80 p-2 font-mono text-xs leading-relaxed">
                {formatToolPayloadForDisplay(toolCall.input)}
              </pre>
            </div>
          )}
          {toolCall.output !== undefined && (
            <div>
              <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Output</div>
              <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap break-words rounded-sm bg-muted/80 p-2 font-mono text-xs leading-relaxed">
                {formatToolPayloadForDisplay(toolCall.output)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
