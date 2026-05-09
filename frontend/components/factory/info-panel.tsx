"use client"

import { useMemo, useState } from "react"
import {
  CaretDownIcon,
  CaretRightIcon,
  FileCsvIcon,
  FileIcon,
  FileImageIcon,
  FilePdfIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

import {
  STATUS_LABELS,
  type Machine,
  type StatusKey,
} from "@/lib/factory"
import {
  countFiles,
  getDocTree,
  type DocExt,
  type DocFile,
  type DocFolder,
  type DocNode,
  type DocStatus,
} from "@/lib/factory-docs"
import { cn } from "@/lib/utils"

type InfoPanelProps = {
  machine: Machine | null
  onClose: () => void
}

export function InfoPanel({ machine, onClose }: InfoPanelProps) {
  if (!machine) {
    return (
      <div className="flex h-full min-h-[280px] items-center justify-center border bg-card p-6 text-sm text-muted-foreground">
        Select a machine to view its specs and knowledge base.
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col border bg-card text-sm">
      <Header machine={machine} onClose={onClose} />
      <Separator />
      <div className="flex min-h-0 flex-1 flex-col">
        <SpecsSection machine={machine} />
        <Separator />
        <DocsSection machine={machine} />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

function Header({
  machine,
  onClose,
}: {
  machine: Machine
  onClose: () => void
}) {
  return (
    <div className="flex items-start justify-between gap-2 px-5 py-4">
      <div className="flex min-w-0 flex-1 items-baseline gap-2">
        <h3 className="truncate text-base font-medium">{machine.name}</h3>
        <span className="shrink-0 font-mono text-[11px] tracking-wider text-muted-foreground">
          ({machine.id})
        </span>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="-mr-1 -mt-1 p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Close info panel"
      >
        <XIcon size={16} weight="bold" />
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Specs (top half — independently scrollable)
// ---------------------------------------------------------------------------

function SpecsSection({ machine }: { machine: Machine }) {
  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-5 pt-4 pb-2">
        <SectionHeading>Specifications</SectionHeading>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="px-5 pb-4">
          <dl className="space-y-2">
            <SpecRow label="Asset ID" value={machine.id} mono />
            <SpecRow label="Type" value={machine.name} />
            <SpecRow label="Zone" value={zoneName(machine.zone)} />
            <SpecRow label="Status" value={machine.status} />
          </dl>

          <div className="mt-5 space-y-3">
            {(Object.keys(STATUS_LABELS) as StatusKey[]).map((key) => {
              const val = machine.k[key]
              return (
                <div key={key}>
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {STATUS_LABELS[key]}
                  </div>
                  {val ? (
                    <p className="mt-0.5 text-sm leading-snug">{val}</p>
                  ) : (
                    <Badge
                      variant="ghost"
                      className="mt-1 border border-dashed border-border text-muted-foreground"
                    >
                      Not yet captured
                    </Badge>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </ScrollArea>
    </section>
  )
}

function SpecRow({
  label,
  value,
  mono,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("text-sm", mono && "font-mono text-[13px]")}>
        {value}
      </dd>
    </div>
  )
}

const ZONE_NAMES: Record<Machine["zone"], string> = {
  machiningA: "Machining bay",
  machiningB: "Machining bay",
  assembly: "Assembly line",
  utilities: "Utilities",
  packaging: "Packaging & dispatch",
}

function zoneName(z: Machine["zone"]): string {
  return ZONE_NAMES[z]
}

// ---------------------------------------------------------------------------
// Docs (bottom half — knowledge base file tree, independently scrollable)
// ---------------------------------------------------------------------------

function DocsSection({ machine }: { machine: Machine }) {
  const tree = useMemo(() => getDocTree(machine), [machine])
  const counts = useMemo(() => countFiles(tree), [tree])

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-2">
        <SectionHeading>Knowledge base</SectionHeading>
        <span className="font-mono text-[11px] text-muted-foreground">
          {counts.total} files
        </span>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="pb-4">
          <TreeNode node={tree} depth={0} defaultOpen />
        </div>
      </ScrollArea>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Tree
// ---------------------------------------------------------------------------

function TreeNode({
  node,
  depth,
  defaultOpen,
}: {
  node: DocNode
  depth: number
  defaultOpen?: boolean
}) {
  if (node.type === "folder") {
    return <TreeFolder folder={node} depth={depth} defaultOpen={defaultOpen} />
  }
  return <TreeFile file={node} depth={depth} />
}

function TreeFolder({
  folder,
  depth,
  defaultOpen,
}: {
  folder: DocFolder
  depth: number
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen ?? depth < 2)
  const indent = depth * 12 + 8

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        className="group flex w-full items-center gap-1.5 py-1 pr-2 text-left hover:bg-muted/60"
        style={{ paddingLeft: indent }}
      >
        {open ? (
          <CaretDownIcon size={11} className="text-muted-foreground" />
        ) : (
          <CaretRightIcon size={11} className="text-muted-foreground" />
        )}
        {open ? (
          <FolderOpenIcon size={14} className="text-muted-foreground" />
        ) : (
          <FolderIcon size={14} className="text-muted-foreground" />
        )}
        <span className="truncate font-mono text-[12px]">{folder.name}</span>
        <span className="ml-auto font-mono text-[10px] text-muted-foreground">
          {folder.children.length}
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        {folder.children.map((c, i) => (
          <TreeNode key={`${c.type}-${i}`} node={c} depth={depth + 1} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

function TreeFile({ file, depth }: { file: DocFile; depth: number }) {
  const Icon = fileIcon(file.ext)
  const isMissing = file.status === "missing"
  const indent = depth * 12 + 8 + 14 // align with folder name (after caret)

  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-1.5 py-1 pr-2 text-left hover:bg-muted/60",
        isMissing && "text-muted-foreground",
      )}
      style={{ paddingLeft: indent }}
    >
      <Icon
        size={14}
        weight="duotone"
        className={cn(
          "shrink-0",
          isMissing ? "text-muted-foreground/60" : fileIconColor(file.ext),
        )}
      />
      <span
        className={cn(
          "truncate font-mono text-[12px]",
          isMissing && "italic",
        )}
      >
        {file.name}
      </span>
      <span
        className="ml-auto inline-block size-1.5 shrink-0 rounded-full"
        style={{ background: statusColor(file.status) }}
        aria-hidden
      />
    </button>
  )
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
      {children}
    </h4>
  )
}

function statusColor(s: DocStatus): string {
  if (s === "verified") return "#639922"
  if (s === "draft") return "#EF9F27"
  return "#9CA3AF"
}

function fileIcon(ext: DocExt) {
  switch (ext) {
    case "pdf":
      return FilePdfIcon
    case "csv":
      return FileCsvIcon
    case "jpg":
      return FileImageIcon
    case "md":
      return FileTextIcon
    default:
      return FileIcon
  }
}

function fileIconColor(ext: DocExt): string {
  switch (ext) {
    case "pdf":
      return "text-rose-500"
    case "csv":
      return "text-emerald-500"
    case "jpg":
      return "text-violet-500"
    case "md":
      return "text-sky-500"
    default:
      return "text-muted-foreground"
  }
}
