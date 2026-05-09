import type { BackendProtocol } from "deepagents"

/**
 * DeepAgents treats any backend with an `execute` function as sandbox-capable and exposes
 * the `execute` tool. `CompositeBackend` defines `execute` but throws unless the *default*
 * backend is a sandbox — so the model can still invoke `execute` and crash the turn.
 * Hiding `execute` makes `isSandboxBackend` false so the tool is filtered from the model
 * and never invoked.
 */
export function stripExecuteFromBackend(backend: BackendProtocol): BackendProtocol {
  return new Proxy(backend as object, {
    get(target, prop, receiver) {
      if (prop === "execute") return undefined
      return Reflect.get(target, prop, receiver)
    },
    has(target, prop) {
      if (prop === "execute") return false
      return Reflect.has(target, prop)
    },
  }) as BackendProtocol
}
