import path from "node:path"

/** On-disk root for virtual `/data/...` (agent-created files). */
export const AGENT_DATA_DIR = path.join(process.cwd(), "agent-workspace")

/** Read-only assistant briefs for virtual `/context/...`. */
export const CONTEXT_ROOT = path.join(process.cwd(), "lib", "ai", "context")
