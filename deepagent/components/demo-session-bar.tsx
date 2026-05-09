"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"

/** Hackathon demo: fixed “logged in” operator profile (no real auth). */
export function DemoSessionBar() {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4">
      <div className="min-w-0">
        <span className="text-sm font-semibold tracking-tight text-foreground">Tribal Twin</span>
        <span className="hidden text-xs text-muted-foreground sm:inline"> · Floor capture</span>
      </div>
      <div className="flex min-w-0 max-w-[70vw] items-center gap-2.5 rounded-lg border border-border/80 bg-muted/30 py-1 pl-1 pr-2.5 sm:pr-3">
        <Avatar className="size-8 border border-border/60">
          <AvatarFallback className="text-xs font-semibold">MP</AvatarFallback>
        </Avatar>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-medium text-foreground">Marco Perini</div>
          <div className="truncate text-xs text-muted-foreground">Senior mechanical engineer</div>
        </div>
      </div>
    </header>
  )
}
