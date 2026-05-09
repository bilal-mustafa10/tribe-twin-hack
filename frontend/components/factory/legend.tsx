import { ZONE_COLORS } from "@/lib/factory"

const ZONES: Array<{ key: keyof typeof ZONE_COLORS; label: string }> = [
  { key: "machiningA", label: "Machining" },
  { key: "assembly", label: "Assembly" },
  { key: "utilities", label: "Utilities" },
  { key: "packaging", label: "Packaging" },
]

const STATUS = [
  { color: "#639922", label: "OK" },
  { color: "#EF9F27", label: "Attention" },
  { color: "#E24B4A", label: "Down" },
]

export function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      {ZONES.map(({ key, label }) => (
        <span key={key} className="flex items-center gap-1.5">
          <span
            className="inline-block size-2.5 rounded-sm"
            style={{ background: ZONE_COLORS[key].fill }}
          />
          {label}
        </span>
      ))}
      <span className="mx-2 h-3 w-px bg-border" aria-hidden />
      {STATUS.map(({ color, label }) => (
        <span key={label} className="flex items-center gap-1.5">
          <span
            className="inline-block size-2 rounded-full"
            style={{ background: color }}
          />
          {label}
        </span>
      ))}
    </div>
  )
}
