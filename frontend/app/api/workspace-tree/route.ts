import { mkdir, readdir } from "node:fs/promises"
import path from "node:path"
import { AGENT_DATA_DIR } from "@/lib/ai/agent-paths"

export type WorkspaceNode =
  | { kind: "file"; name: string; relPath: string }
  | { kind: "dir"; name: string; relPath: string; children: WorkspaceNode[] }

async function walkDir(relPath: string): Promise<WorkspaceNode[]> {
  const abs = path.join(AGENT_DATA_DIR, relPath)
  let entries: Awaited<ReturnType<typeof readdir>>
  try {
    entries = await readdir(abs, { withFileTypes: true })
  } catch {
    return []
  }

  const nodes: WorkspaceNode[] = []
  for (const e of entries) {
    if (e.name.startsWith(".")) continue
    const rel = relPath ? path.join(relPath, e.name) : e.name
    const relPosix = rel.split(path.sep).join("/")
    if (e.isDirectory()) {
      nodes.push({
        kind: "dir",
        name: e.name,
        relPath: relPosix,
        children: await walkDir(rel),
      })
    } else {
      nodes.push({ kind: "file", name: e.name, relPath: relPosix })
    }
  }

  nodes.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "dir" ? -1 : 1
    return a.name.localeCompare(b.name)
  })
  return nodes
}

export async function GET() {
  await mkdir(AGENT_DATA_DIR, { recursive: true })
  const nodes = await walkDir("")
  return Response.json({
    root: AGENT_DATA_DIR,
    nodes,
  })
}
