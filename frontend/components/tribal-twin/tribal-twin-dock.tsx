"use client"

import { ChatPane } from "@/components/tribal-twin/chat-pane"

/** Tribal Twin deep-agent UI (server APIs under `/api/`). */
export function TribalTwinDock() {
  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="shrink-0 border-b border-border bg-muted/20 px-2 py-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        Tribal Twin · Agent
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <ChatPane />
      </div>
    </div>
  )
}
