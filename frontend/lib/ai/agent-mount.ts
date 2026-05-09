import { existsSync, mkdirSync, rmSync } from "node:fs"
import { AGENT_DATA_DIR, CONTEXT_ROOT } from "@/lib/ai/agent-paths"
import { ensureFactoryFloorScaffold } from "@/lib/ai/factory-scaffold"

export { AGENT_DATA_DIR, CONTEXT_ROOT }

/** Remove everything under the agent workspace (virtual `/data/`). */
export function clearAgentDataWorkspace(): void {
  if (existsSync(AGENT_DATA_DIR)) {
    rmSync(AGENT_DATA_DIR, { recursive: true, force: true })
  }
  mkdirSync(AGENT_DATA_DIR, { recursive: true })
  ensureFactoryFloorScaffold()
}

/** Ensure workspace + context roots exist before each turn. */
export function syncAgentFilesystemMount(): void {
  mkdirSync(AGENT_DATA_DIR, { recursive: true })
  mkdirSync(CONTEXT_ROOT, { recursive: true })
  ensureFactoryFloorScaffold()
}
