"use client"

import {
  FLOOR,
  MACHINES,
  ZONE_COLORS,
  ZONE_LABELS,
  statusDot,
  type Machine,
} from "@/lib/factory"

type Blueprint2DProps = {
  selectedId: string | null
  onSelect: (id: string) => void
}

export function Blueprint2D({ selectedId, onSelect }: Blueprint2DProps) {
  return (
    <svg
      viewBox={`0 0 ${FLOOR.width} ${FLOOR.depth}`}
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full text-foreground"
      role="img"
      aria-label="Factory floor plan"
    >
      {/* Outer walls */}
      <rect
        x={20}
        y={20}
        width={640}
        height={480}
        rx={2}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        opacity={0.7}
      />

      {/* Zone dividers */}
      <g
        stroke="currentColor"
        strokeWidth={1}
        opacity={0.3}
        strokeDasharray="6 3"
      >
        <line x1={340} y1={20} x2={340} y2={340} />
        <line x1={20} y1={340} x2={660} y2={340} />
        <line x1={340} y1={340} x2={340} y2={500} />
      </g>

      {/* Doors */}
      <g fill="none" stroke="currentColor" strokeWidth={1.5} opacity={0.5}>
        <path d="M 20 240 Q 0 240 0 260" />
        <path d="M 660 420 Q 680 420 680 440" />
      </g>
      <rect
        x={14}
        y={238}
        width={12}
        height={26}
        rx={2}
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth={1}
        opacity={0.5}
      />
      <rect
        x={654}
        y={418}
        width={12}
        height={26}
        rx={2}
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth={1}
        opacity={0.5}
      />

      {/* Floor grid marks */}
      <g stroke="currentColor" strokeWidth={0.5} opacity={0.15}>
        {[100, 180, 260, 420, 500, 580].map((x) => (
          <line key={`v${x}`} x1={x} y1={20} x2={x} y2={500} />
        ))}
        {[100, 180, 260, 420].map((y) => (
          <line key={`h${y}`} x1={20} y1={y} x2={660} y2={y} />
        ))}
      </g>

      {/* Pipe runs */}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeDasharray="8 4"
        opacity={0.4}
      >
        <path d="M 40 50 L 40 310 L 320 310" />
        <path d="M 360 50 L 630 50 L 630 310" />
        <path d="M 40 370 L 320 370 L 320 470" />
      </g>

      {/* Zone labels */}
      <g fontSize={11} fill="currentColor" opacity={0.6} letterSpacing={1}>
        {ZONE_LABELS.map(({ label, at }) => (
          <text key={label} x={at.x} y={at.y}>
            {label}
          </text>
        ))}
      </g>

      {/* Machines */}
      {MACHINES.map((m) => (
        <MachineRect
          key={m.id}
          machine={m}
          selected={selectedId === m.id}
          onSelect={onSelect}
        />
      ))}

      {/* Flow arrows */}
      <defs>
        <marker
          id="fa"
          viewBox="0 0 10 10"
          refX={8}
          refY={5}
          markerWidth={5}
          markerHeight={5}
          orient="auto-start-reverse"
        >
          <path
            d="M2 2L8 5L2 8"
            fill="none"
            stroke="context-stroke"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>
      <g
        stroke="currentColor"
        strokeWidth={1}
        opacity={0.3}
        markerEnd="url(#fa)"
      >
        <line x1={320} y1={155} x2={365} y2={95} />
        <line x1={505} y1={130} x2={505} y2={145} />
        <line x1={575} y1={245} x2={505} y2={365} />
        <line x1={505} y1={425} x2={435} y2={430} />
        <line x1={505} y1={425} x2={580} y2={430} />
      </g>
    </svg>
  )
}

type MachineRectProps = {
  machine: Machine
  selected: boolean
  onSelect: (id: string) => void
}

function MachineRect({ machine, selected, onSelect }: MachineRectProps) {
  const zone = ZONE_COLORS[machine.zone]
  const { x, y, w, h } = machine.rect
  const cx = x + w / 2
  return (
    <g
      className="cursor-pointer transition-opacity hover:opacity-85"
      onClick={() => onSelect(machine.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(machine.id)
        }
      }}
      aria-label={`${machine.id} ${machine.name}`}
    >
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={4}
        fill={zone.fill}
        fillOpacity={selected ? 0.35 : 0.2}
        stroke={selected ? "#EF9F27" : zone.stroke}
        strokeWidth={selected ? 2.5 : 1}
      />
      <text
        x={cx}
        y={y + 20}
        textAnchor="middle"
        fontSize={10}
        fontWeight={500}
        fill={zone.idFill}
        opacity={0.75}
        className="pointer-events-none"
      >
        {machine.id}
      </text>
      <text
        x={cx}
        y={y + 40}
        textAnchor="middle"
        fontSize={13}
        fontWeight={500}
        className="pointer-events-none fill-foreground"
      >
        {machine.name}
      </text>
      <circle
        cx={x + w - 15}
        cy={y + 13}
        r={4}
        fill={statusDot(machine.status)}
      />
    </g>
  )
}
