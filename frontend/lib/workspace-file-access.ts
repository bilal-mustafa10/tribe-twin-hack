import path from "node:path"
import { AGENT_DATA_DIR } from "@/lib/ai/agent-paths"

const ROOT = path.resolve(AGENT_DATA_DIR)

/**
 * Resolve a workspace-relative path (posix, from tree API) to an absolute path,
 * or null if traversal / escape is attempted.
 */
export function resolveSafeWorkspaceFilePath(relPath: string): string | null {
  if (!relPath || typeof relPath !== "string") return null
  const trimmed = relPath.trim().replace(/\\/g, "/")
  if (!trimmed || trimmed.startsWith("/")) return null

  const segments = trimmed.split("/").filter((s) => s.length > 0)
  if (segments.length === 0) return null
  for (const s of segments) {
    if (s === "." || s === "..") return null
  }

  const joined = path.join(ROOT, ...segments)
  const resolved = path.resolve(joined)
  if (resolved !== ROOT && !resolved.startsWith(ROOT + path.sep)) return null
  return resolved
}

export function audioContentTypeForPath(absPath: string): string {
  const ext = path.extname(absPath).toLowerCase()
  const map: Record<string, string> = {
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".oga": "audio/ogg",
    ".webm": "audio/webm",
    ".m4a": "audio/mp4",
    ".aac": "audio/aac",
    ".flac": "audio/flac",
    ".opus": "audio/opus",
  }
  return map[ext] ?? "application/octet-stream"
}
