import { readFile, stat } from "node:fs/promises"
import { audioContentTypeForPath, resolveSafeWorkspaceFilePath } from "@/lib/workspace-file-access"
import { getFilePreviewKind } from "@/lib/workspace-file-preview"

const MAX_TEXT_BYTES = 2 * 1024 * 1024
const MAX_AUDIO_BYTES = 100 * 1024 * 1024

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const rel = searchParams.get("path")?.trim() ?? ""

  const abs = resolveSafeWorkspaceFilePath(rel)
  if (!abs) {
    return new Response("Invalid or forbidden path", { status: 400 })
  }

  const kind = getFilePreviewKind(rel)
  if (!kind) {
    return new Response("This file type cannot be previewed here", { status: 415 })
  }

  let st: Awaited<ReturnType<typeof stat>>
  try {
    st = await stat(abs)
  } catch {
    return new Response("Not found", { status: 404 })
  }

  if (!st.isFile()) {
    return new Response("Not a file", { status: 404 })
  }

  if (kind === "text") {
    if (st.size > MAX_TEXT_BYTES) {
      return new Response("File is too large to preview", { status: 413 })
    }
    const text = await readFile(abs, "utf8")
    return new Response(text, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    })
  }

  if (st.size > MAX_AUDIO_BYTES) {
    return new Response("Audio file is too large to stream here", { status: 413 })
  }

  const buf = await readFile(abs)
  const contentType = audioContentTypeForPath(abs)
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "no-store",
    },
  })
}
