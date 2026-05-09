import type { Machine } from "./factory"

export type DocStatus = "verified" | "draft" | "missing"

export type DocExt = "md" | "pdf" | "csv" | "jpg"

export type DocFile = {
  type: "file"
  name: string
  ext: DocExt
  status: DocStatus
  description?: string
  updated?: string
  size?: string
}

export type DocFolder = {
  type: "folder"
  name: string
  children: DocNode[]
}

export type DocNode = DocFile | DocFolder

function hash(seed: string): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

/** Deterministic but varied status driven by a seed string. */
function detStatus(seed: string, missingChance = 1): DocStatus {
  const r = hash(seed) % 10
  if (r < 7) return "verified"
  if (r < 9) return "draft"
  return missingChance > 0 ? "missing" : "draft"
}

function detDate(seed: string): string {
  const h = hash(seed)
  const month = (h % 12) + 1
  const day = (h % 28) + 1
  const year = 2024 + ((h >> 4) % 2)
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

function detSize(seed: string): string {
  const h = hash(seed)
  const kb = (h % 1900) + 12
  if (kb > 1024) return `${(kb / 1024).toFixed(1)} MB`
  return `${kb} KB`
}

function statusFromKnowledge(value: string | null): DocStatus {
  return value ? "verified" : "missing"
}

const DESCRIPTIONS = {
  manual:
    "Vendor-supplied operating manual covering startup, shutdown and routine procedures.",
  quickstart: "Internal one-page run-up checklist used by new operators.",
  schematic: "Latest revision of the electrical / hydraulic schematic.",
  service: "Append-only log of every service event, with technician initials.",
  schedule: "Planned maintenance intervals and inspection windows.",
  parts: "Spare-parts BOM with vendor SKUs and lead times.",
  loto: "Lockout / tagout isolation steps for safe servicing.",
  ppe: "Required personal protective equipment by task.",
  photos: "Reference photography for orientation and training.",
} as const

export function getDocTree(machine: Machine): DocFolder {
  const id = machine.id
  const lid = id.toLowerCase()

  return {
    type: "folder",
    name: `${id} ${machine.name}`,
    children: [
      {
        type: "folder",
        name: "01_Manuals",
        children: [
          {
            type: "file",
            name: "operating-manual.pdf",
            ext: "pdf",
            status: detStatus(`${id}-om`),
            description: DESCRIPTIONS.manual,
            updated: detDate(`${id}-om`),
            size: detSize(`${id}-om`),
          },
          {
            type: "file",
            name: "quickstart.md",
            ext: "md",
            status: detStatus(`${id}-qs`),
            description: DESCRIPTIONS.quickstart,
            updated: detDate(`${id}-qs`),
            size: detSize(`${id}-qs`),
          },
          {
            type: "file",
            name: "electrical-schematic.pdf",
            ext: "pdf",
            status: detStatus(`${id}-es`),
            description: DESCRIPTIONS.schematic,
            updated: detDate(`${id}-es`),
            size: detSize(`${id}-es`),
          },
        ],
      },
      {
        type: "folder",
        name: "02_Maintenance",
        children: [
          {
            type: "file",
            name: "service-history.csv",
            ext: "csv",
            status: "verified",
            description: DESCRIPTIONS.service,
            updated: detDate(`${id}-sh`),
            size: detSize(`${id}-sh`),
          },
          {
            type: "file",
            name: "maintenance-schedule.md",
            ext: "md",
            status: "verified",
            description: DESCRIPTIONS.schedule,
            updated: detDate(`${id}-ms`),
            size: detSize(`${id}-ms`),
          },
          {
            type: "file",
            name: "failure-modes.md",
            ext: "md",
            status: statusFromKnowledge(machine.k.f),
            description: machine.k.f ?? "Not yet captured.",
            updated: machine.k.f ? detDate(`${id}-fm`) : undefined,
            size: machine.k.f ? detSize(`${id}-fm`) : undefined,
          },
          {
            type: "file",
            name: "parts-list.csv",
            ext: "csv",
            status: detStatus(`${id}-pl`),
            description: DESCRIPTIONS.parts,
            updated: detDate(`${id}-pl`),
            size: detSize(`${id}-pl`),
          },
        ],
      },
      {
        type: "folder",
        name: "03_Safety",
        children: [
          {
            type: "file",
            name: "lockout-tagout.md",
            ext: "md",
            status: "verified",
            description: DESCRIPTIONS.loto,
            updated: detDate(`${id}-lo`),
            size: detSize(`${id}-lo`),
          },
          {
            type: "file",
            name: "hazard-log.md",
            ext: "md",
            status: statusFromKnowledge(machine.k.s),
            description: machine.k.s ?? "Not yet captured.",
            updated: machine.k.s ? detDate(`${id}-hl`) : undefined,
            size: machine.k.s ? detSize(`${id}-hl`) : undefined,
          },
          {
            type: "file",
            name: "ppe-requirements.md",
            ext: "md",
            status: "verified",
            description: DESCRIPTIONS.ppe,
            updated: detDate(`${id}-pp`),
            size: detSize(`${id}-pp`),
          },
        ],
      },
      {
        type: "folder",
        name: "04_Operations",
        children: [
          {
            type: "file",
            name: "workarounds.md",
            ext: "md",
            status: statusFromKnowledge(machine.k.w),
            description: machine.k.w ?? "Not yet captured.",
            updated: machine.k.w ? detDate(`${id}-wa`) : undefined,
            size: machine.k.w ? detSize(`${id}-wa`) : undefined,
          },
          {
            type: "file",
            name: "known-quirks.md",
            ext: "md",
            status: statusFromKnowledge(machine.k.q),
            description: machine.k.q ?? "Not yet captured.",
            updated: machine.k.q ? detDate(`${id}-kq`) : undefined,
            size: machine.k.q ? detSize(`${id}-kq`) : undefined,
          },
        ],
      },
      {
        type: "folder",
        name: "05_Photos",
        children: [
          {
            type: "file",
            name: `${lid}-front.jpg`,
            ext: "jpg",
            status: "verified",
            description: DESCRIPTIONS.photos,
            updated: detDate(`${id}-front`),
            size: detSize(`${id}-front`),
          },
          {
            type: "file",
            name: `${lid}-controls.jpg`,
            ext: "jpg",
            status: "verified",
            description: DESCRIPTIONS.photos,
            updated: detDate(`${id}-controls`),
            size: detSize(`${id}-controls`),
          },
        ],
      },
    ],
  }
}

export function countFiles(folder: DocFolder): {
  total: number
  verified: number
  draft: number
  missing: number
} {
  let total = 0
  let verified = 0
  let draft = 0
  let missing = 0
  const walk = (n: DocNode) => {
    if (n.type === "file") {
      total++
      if (n.status === "verified") verified++
      else if (n.status === "draft") draft++
      else missing++
    } else {
      for (const c of n.children) walk(c)
    }
  }
  walk(folder)
  return { total, verified, draft, missing }
}
