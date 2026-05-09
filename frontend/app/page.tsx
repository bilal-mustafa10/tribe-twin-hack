"use client"

import dynamic from "next/dynamic"
import { useMemo, useState } from "react"

import { InfoPanel } from "@/components/factory/info-panel"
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
    <div className="min-h-svh bg-background">
      <div className="mx-auto max-w-8xl px-4 py-6 sm:px-6 lg:px-8">
        {/*<header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">
            Factory floor
          </h1>
          <p className="text-sm text-muted-foreground">
            Interactive blueprint of plant machinery — click any unit to view
            its operational knowledge profile.
          </p>
        </header>*/}

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section>
            <div className="relative aspect-[4/3] overflow-hidden rounded-none border bg-card">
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
          <aside className="lg:relative">
            <div className="lg:absolute lg:inset-0">
              <InfoPanel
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
