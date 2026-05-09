"use client"

import dynamic from "next/dynamic"
import { useMemo, useState } from "react"

import { FactoryRightRail } from "@/components/factory/factory-right-rail"
import { TribalTwinDock } from "@/components/tribal-twin/tribal-twin-dock"
import { MACHINES } from "@/lib/factory"

const Blueprint3D = dynamic(
  () =>
    import("@/components/factory/blueprint-3d").then((m) => ({
      default: m.Blueprint3D,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
        Loading 3D view…
      </div>
    ),
  },
)

export default function Page() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const machine = useMemo(
    () => MACHINES.find((m) => m.id === selectedId) ?? null,
    [selectedId],
  )

  return (
    <div className="min-h-svh min-w-0 overflow-x-hidden bg-background">
      <div className="mx-auto max-w-8xl min-w-0 px-4 py-6 sm:px-6 lg:px-8">
        {/*
          lg: fixed viewport height so long chats scroll inside the pane instead of
          stretching the page. All three columns share this height (min-h-0 + overflow).
        */}
        <div className="grid min-h-0 grid-cols-1 gap-4 lg:h-[calc(100svh-6rem)] lg:max-h-[calc(100svh-6rem)] lg:min-h-0 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)_minmax(0,340px)] lg:items-stretch lg:overflow-hidden">
          {/* Chat — capped on small; fills grid cell on lg (scroll is inside ChatPane) */}
          <aside className="order-1 flex min-h-0 min-w-0 flex-col overflow-hidden lg:order-none lg:h-full lg:min-h-0">
            <div className="flex h-[min(52svh,480px)] max-h-[min(52svh,480px)] min-h-[260px] flex-col overflow-hidden rounded-none border border-border bg-card lg:h-full lg:max-h-full lg:min-h-0">
              <TribalTwinDock />
            </div>
          </aside>

          {/*
            Mobile: fixed aspect so the floor reads at a glance.
            lg: fill the grid row so the canvas matches chat + info column height.
          */}
          <section className="order-2 min-h-0 min-w-0 overflow-hidden lg:order-none lg:flex lg:h-full lg:min-h-0 lg:flex-col">
            <div className="relative aspect-[4/3] w-full max-w-full min-h-0 overflow-hidden rounded-none border bg-card lg:aspect-auto lg:h-full lg:min-h-0 lg:flex-1">
              <Blueprint3D
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          </section>

          {/*
            On `lg` we use absolute positioning inside the aside so the info
            panel is constrained to the same height as the canvas (the grid
            row stretches to the canvas's aspect-derived height). On smaller
            screens the panel just renders inline.
          */}
          <aside className="order-3 min-h-0 min-w-0 overflow-hidden lg:relative lg:order-none lg:h-full lg:min-h-0">
            <div className="min-h-[240px] min-w-0 lg:absolute lg:inset-0 lg:min-h-0">
              <FactoryRightRail
                machine={machine}
                onClose={() => setSelectedId(null)}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
