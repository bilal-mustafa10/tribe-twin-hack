export type StatusKey = "f" | "w" | "s" | "q"

export type MachineStatus = "Operational" | "Needs attention" | "Down"

export type ZoneId =
  | "machiningA"
  | "machiningB"
  | "assembly"
  | "utilities"
  | "packaging"

export type ZoneColors = {
  fill: string
  stroke: string
  idFill: string
}

export const ZONE_COLORS: Record<ZoneId, ZoneColors> = {
  machiningA: { fill: "#85B7EB", stroke: "#378ADD", idFill: "#185FA5" },
  machiningB: { fill: "#F0997B", stroke: "#D85A30", idFill: "#993C1D" },
  assembly: { fill: "#5DCAA5", stroke: "#1D9E75", idFill: "#0F6E56" },
  utilities: { fill: "#B4B2A9", stroke: "#888780", idFill: "#5F5E5A" },
  packaging: { fill: "#AFA9EC", stroke: "#7F77DD", idFill: "#534AB7" },
}

export type Machine = {
  id: string
  name: string
  zone: ZoneId
  status: MachineStatus
  pct: number
  /** SVG-space rectangle inside the 680×520 floor plan */
  rect: { x: number; y: number; w: number; h: number }
  k: Record<StatusKey, string | null>
}

/**
 * Floor plan dimensions in SVG units. Used by both the 2D SVG and the 3D
 * scene (which centers and scales these coordinates).
 */
export const FLOOR = {
  width: 680,
  depth: 520,
  margin: 20,
}

export const MACHINES: Machine[] = [
  {
    id: "A-01",
    name: "CNC mill",
    zone: "machiningA",
    pct: 72,
    status: "Operational",
    rect: { x: 60, y: 65, w: 120, h: 90 },
    k: {
      f: "Spindle bearing wear ~8000hrs",
      w: "Reduce feed 15% on titanium",
      s: "Coolant guard loose, left side",
      q: "Vibrates at 4200 RPM",
    },
  },
  {
    id: "A-02",
    name: "Lathe",
    zone: "machiningA",
    pct: 45,
    status: "Operational",
    rect: { x: 200, y: 65, w: 120, h: 90 },
    k: {
      f: "Chuck jaw misaligns quarterly",
      w: null,
      s: "E-stop delay ~0.5s",
      q: null,
    },
  },
  {
    id: "B-03",
    name: "Press brake",
    zone: "machiningB",
    pct: 18,
    status: "Needs attention",
    rect: { x: 60, y: 185, w: 120, h: 90 },
    k: { f: null, w: null, s: "Foot pedal sticks in cold", q: null },
  },
  {
    id: "B-04",
    name: "Spot welder",
    zone: "machiningB",
    pct: 61,
    status: "Operational",
    rect: { x: 200, y: 185, w: 120, h: 90 },
    k: {
      f: "Electrode tips degrade on galv. steel",
      w: "Double-tap on thick stock",
      s: "Fume extractor clogs monthly",
      q: "Timer reads 0.2s fast",
    },
  },
  {
    id: "C-05",
    name: "Conveyor belt",
    zone: "assembly",
    pct: 35,
    status: "Operational",
    rect: { x: 370, y: 70, w: 270, h: 55 },
    k: {
      f: "Belt tracking drifts on long runs",
      w: "Tap the tensioner bracket",
      s: null,
      q: "Squeaks before jam — listen",
    },
  },
  {
    id: "C-06",
    name: "Robot arm",
    zone: "assembly",
    pct: 52,
    status: "Operational",
    rect: { x: 370, y: 150, w: 120, h: 90 },
    k: {
      f: "Servo jitter on axis 3 under load",
      w: "Home axis 3 before each shift",
      s: "Teach pendant cable fraying",
      q: "Slower in cold mornings until warm-up",
    },
  },
  {
    id: "C-07",
    name: "QC station",
    zone: "assembly",
    pct: 28,
    status: "Operational",
    rect: { x: 510, y: 150, w: 130, h: 90 },
    k: { f: null, w: null, s: null, q: "Camera needs recalibration weekly" },
  },
  {
    id: "D-07",
    name: "Compressor",
    zone: "utilities",
    pct: 55,
    status: "Operational",
    rect: { x: 50, y: 375, w: 130, h: 90 },
    k: {
      f: "Moisture in lines at >70% humidity",
      w: "Drain trap every 2hrs in summer",
      s: "Relief valve last tested 2024",
      q: null,
    },
  },
  {
    id: "D-08",
    name: "Generator",
    zone: "utilities",
    pct: 22,
    status: "Needs attention",
    rect: { x: 200, y: 375, w: 120, h: 90 },
    k: {
      f: "Fuel filter clogs with old diesel",
      w: null,
      s: "Exhaust insulation missing, north",
      q: null,
    },
  },
  {
    id: "E-09",
    name: "Packaging line",
    zone: "packaging",
    pct: 8,
    status: "Down",
    rect: { x: 370, y: 370, w: 270, h: 50 },
    k: { f: null, w: null, s: null, q: "Jams after lunch — possibly thermal" },
  },
  {
    id: "E-10",
    name: "Shrink wrapper",
    zone: "packaging",
    pct: 40,
    status: "Operational",
    rect: { x: 370, y: 435, w: 130, h: 55 },
    k: {
      f: "Film tears at speeds >12m/min",
      w: "Run at 10m/min for thin gauge",
      s: null,
      q: null,
    },
  },
  {
    id: "E-11",
    name: "Loading dock",
    zone: "packaging",
    pct: 15,
    status: "Operational",
    rect: { x: 520, y: 435, w: 120, h: 55 },
    k: { f: null, w: null, s: "Dock leveller hydraulic leak", q: null },
  },
]

export const STATUS_LABELS: Record<StatusKey, string> = {
  f: "Failure modes",
  w: "Workarounds",
  s: "Safety flags",
  q: "Known quirks",
}

export const ZONE_LABELS: Array<{
  zone: ZoneId
  label: string
  /** Center point in SVG coords for the label */
  at: { x: number; y: number }
}> = [
  { zone: "machiningA", label: "MACHINING BAY", at: { x: 160, y: 42 } },
  { zone: "assembly", label: "ASSEMBLY LINE", at: { x: 480, y: 42 } },
  { zone: "utilities", label: "UTILITIES", at: { x: 130, y: 360 } },
  { zone: "packaging", label: "PACKAGING & DISPATCH", at: { x: 470, y: 360 } },
]

export function statusDot(status: MachineStatus): string {
  if (status === "Down") return "#E24B4A"
  if (status === "Needs attention") return "#EF9F27"
  return "#639922"
}

export function pctColor(pct: number): string {
  if (pct < 25) return "#E24B4A"
  if (pct < 50) return "#EF9F27"
  return "#639922"
}
