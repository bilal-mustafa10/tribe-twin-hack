"use client"

import { InfoPanel } from "@/components/factory/info-panel"
import type { Machine } from "@/lib/factory"

/**
 * Right column: machine info panel only (composition wrapper for layout).
 */
export function FactoryRightRail({
  machine,
  onClose,
}: {
  machine: Machine | null
  onClose: () => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <InfoPanel machine={machine} onClose={onClose} />
    </div>
  )
}
