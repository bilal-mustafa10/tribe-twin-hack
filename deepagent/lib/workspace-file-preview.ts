/** Client + server: detect which workspace files support in-app preview (no `node:` imports). */

export type WorkspacePreviewKind = "text" | "audio"

export function getFilePreviewKind(fileNameOrRelPath: string): WorkspacePreviewKind | null {
  const lower = fileNameOrRelPath.toLowerCase()
  const dot = lower.lastIndexOf(".")
  if (dot < 0) return null
  const ext = lower.slice(dot)

  if (ext === ".md" || ext === ".txt" || ext === ".markdown") return "text"

  if (
    ext === ".mp3" ||
    ext === ".wav" ||
    ext === ".ogg" ||
    ext === ".oga" ||
    ext === ".webm" ||
    ext === ".m4a" ||
    ext === ".aac" ||
    ext === ".flac" ||
    ext === ".opus"
  ) {
    return "audio"
  }

  return null
}

export function isMarkdownPath(p: string): boolean {
  return p.toLowerCase().endsWith(".md") || p.toLowerCase().endsWith(".markdown")
}
