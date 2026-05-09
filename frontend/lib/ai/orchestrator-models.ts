/** Allowed orchestrator models (UI id === API id for each provider). */

export type OrchestratorProvider = "anthropic" | "openai" | "ollama"

export type OrchestratorModelEntry = {
  id: string
  label: string
  provider: OrchestratorProvider
  /** Passed to the provider SDK as `model`. */
  apiModel: string
}

export const DEFAULT_ORCHESTRATOR_MODEL_ID = "local-gemma4"

export const ORCHESTRATOR_MODELS: OrchestratorModelEntry[] = [
  {
    id: "local-gemma4",
    label: "Local Gemma 4",
    provider: "ollama",
    /** Ollama tag; override anytime with env `OLLAMA_MODEL` on the server. */
    apiModel: "gemma3:4b",
  },
  {
    id: "claude-sonnet-4-6",
    label: "Sonnet 4.6",
    provider: "anthropic",
    apiModel: "claude-sonnet-4-6",
  },
  {
    id: "claude-opus-4-6",
    label: "Opus 4.6",
    provider: "anthropic",
    apiModel: "claude-opus-4-6",
  },
  {
    id: "claude-haiku-4-5",
    label: "Haiku 4.5",
    provider: "anthropic",
    apiModel: "claude-haiku-4-5",
  },
  {
    id: "gpt-5.4",
    label: "GPT-5.4",
    provider: "openai",
    apiModel: "gpt-5.4",
  },
  {
    id: "gpt-5.4-pro",
    label: "GPT-5.4 Pro",
    provider: "openai",
    apiModel: "gpt-5.4-pro",
  },
  {
    id: "gpt-5.4-mini",
    label: "GPT-5.4 mini",
    provider: "openai",
    apiModel: "gpt-5.4-mini",
  },
]

const ALLOWED_IDS = new Set(ORCHESTRATOR_MODELS.map((m) => m.id))

export function isOrchestratorModelId(id: string): boolean {
  return ALLOWED_IDS.has(id)
}

export function resolveOrchestratorModelId(
  id: string | undefined
): string {
  if (id && isOrchestratorModelId(id)) return id
  return DEFAULT_ORCHESTRATOR_MODEL_ID
}

export function getOrchestratorModelEntry(id: string): OrchestratorModelEntry | undefined {
  return ORCHESTRATOR_MODELS.find((m) => m.id === id)
}
