import path from "node:path"
import { copyFileSync, existsSync, mkdirSync } from "node:fs"
import { AGENT_DATA_DIR } from "@/lib/ai/agent-paths"

/**
 * Minimal factory scaffold under `agent-workspace/` (virtual `/data/`).
 * Seeds empty `audio/` plus `operator_stories/` with one tracked **example** operator-memory file (copied once if missing).
 */
const FACTORY_SCAFFOLD_REL_DIRS: readonly string[] = [
  "factory_memory/floor_1/machine_b12/operator_stories",
  "factory_memory/floor_1/machine_b12/audio",
]

const OPERATOR_EXAMPLE_REL = "factory_memory/floor_1/machine_b12/operator_stories/anna_2026-05-09.md"
const OPERATOR_EXAMPLE_SOURCE = path.join(
  process.cwd(),
  "lib",
  "ai",
  "factory-operator-examples",
  "anna_2026-05-09.md"
)

export function ensureFactoryFloorScaffold(): void {
  for (const rel of FACTORY_SCAFFOLD_REL_DIRS) {
    const abs = path.join(AGENT_DATA_DIR, ...rel.split("/"))
    mkdirSync(abs, { recursive: true })
  }

  const dest = path.join(AGENT_DATA_DIR, ...OPERATOR_EXAMPLE_REL.split("/"))
  if (!existsSync(dest) && existsSync(OPERATOR_EXAMPLE_SOURCE)) {
    copyFileSync(OPERATOR_EXAMPLE_SOURCE, dest)
  }
}
