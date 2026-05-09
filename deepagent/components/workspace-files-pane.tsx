"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { FileText, Folder, Music, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ChatMarkdown } from "@/components/chat-markdown"
import { getFilePreviewKind, isMarkdownPath } from "@/lib/workspace-file-preview"

export type WorkspaceNode =
  | { kind: "file"; name: string; relPath: string }
  | { kind: "dir"; name: string; relPath: string; children: WorkspaceNode[] }

type TreeResponse = { root: string; nodes: WorkspaceNode[] }

type FilePreviewState =
  | {
      kind: "text"
      path: string
      name: string
      content: string | null
      error: string | null
      loading: boolean
    }
  | { kind: "audio"; path: string; name: string }

function fileUrl(path: string) {
  return `/api/workspace-file?path=${encodeURIComponent(path)}`
}

function TreeBranch({
  node,
  depth,
  onOpenFile,
}: {
  node: WorkspaceNode
  depth: number
  onOpenFile: (relPath: string, name: string) => void
}) {
  const pad = depth * 14
  if (node.kind === "file") {
    const previewKind = getFilePreviewKind(node.name)
    const row = (
      <>
        {previewKind === "audio" ? (
          <Music className="size-4 shrink-0 text-violet-600/90 dark:text-violet-400/90" />
        ) : (
          <FileText className="size-4 shrink-0 opacity-70" />
        )}
        <span className="truncate text-left">{node.name}</span>
      </>
    )

    if (previewKind) {
      return (
        <button
          type="button"
          className="flex w-full min-w-0 items-center gap-2 rounded-md py-1 text-left font-mono text-sm text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          style={{ paddingLeft: pad }}
          onClick={() => onOpenFile(node.relPath, node.name)}
        >
          {row}
        </button>
      )
    }

    return (
      <div
        className="flex items-center gap-2 py-1 font-mono text-sm text-muted-foreground/80"
        style={{ paddingLeft: pad }}
      >
        {row}
      </div>
    )
  }
  return (
    <div className="select-none">
      <div
        className="flex items-center gap-2 py-1 font-mono text-sm font-medium text-foreground"
        style={{ paddingLeft: pad }}
      >
        <Folder className="size-4 shrink-0 text-amber-600/90 dark:text-amber-400/90" />
        <span className="truncate">{node.name}/</span>
      </div>
      <div>
        {node.children.map((c) => (
          <TreeBranch key={c.relPath} node={c} depth={depth + 1} onOpenFile={onOpenFile} />
        ))}
      </div>
    </div>
  )
}

export function WorkspaceFilesPane() {
  const [data, setData] = useState<TreeResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [preview, setPreview] = useState<FilePreviewState | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/workspace-tree")
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = (await res.json()) as TreeResponse
      setData(json)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load tree")
    } finally {
      setLoading(false)
    }
  }, [])

  const openFile = useCallback(async (relPath: string, name: string) => {
    const kind = getFilePreviewKind(name)
    if (!kind) return
    if (kind === "audio") {
      setPreview({ kind: "audio", path: relPath, name })
      setPreviewOpen(true)
      return
    }
    setPreview({
      kind: "text",
      path: relPath,
      name,
      content: null,
      error: null,
      loading: true,
    })
    setPreviewOpen(true)
    try {
      const res = await fetch(fileUrl(relPath))
      const bodyText = await res.text()
      if (!res.ok) {
        setPreview({
          kind: "text",
          path: relPath,
          name,
          content: null,
          error: bodyText || res.statusText,
          loading: false,
        })
        return
      }
      setPreview({
        kind: "text",
        path: relPath,
        name,
        content: bodyText,
        error: null,
        loading: false,
      })
    } catch (e) {
      setPreview({
        kind: "text",
        path: relPath,
        name,
        content: null,
        error: e instanceof Error ? e.message : "Failed to load file",
        loading: false,
      })
    }
  }, [])

  const closePreview = useCallback((open: boolean) => {
    setPreviewOpen(open)
    if (!open) {
      setPreview(null)
    }
  }, [])

  const audioSrc = useMemo(
    () => (preview?.kind === "audio" ? fileUrl(preview.path) : null),
    [preview]
  )

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const onRefresh = () => {
      void load()
    }
    window.addEventListener("agent-workspace-changed", onRefresh)
    const id = window.setInterval(() => void load(), 4000)
    return () => {
      window.removeEventListener("agent-workspace-changed", onRefresh)
      window.clearInterval(id)
    }
  }, [load])

  return (
    <div className="flex h-full min-h-0 flex-col border-l border-border bg-card">
      <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-3">
        <span className="text-sm font-semibold tracking-tight text-foreground">Workspace</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="ml-auto size-9"
          onClick={() => void load()}
          aria-label="Refresh tree"
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>
      {data?.root && (
        <div className="shrink-0 border-b border-border/70 px-4 py-3">
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">On disk</div>
          <div className="mt-1 break-all font-mono text-sm leading-snug text-foreground/90">{data.root}</div>
          <p className="mt-2 text-xs leading-snug text-muted-foreground">
            Prebuilt <span className="font-mono">factory_memory/floor_1/machine_b12/</span> with an example{' '}
            <span className="font-mono">operator_stories/anna_2026-05-09.md</span>; the agent adds the rest. Click{' '}
            <span className="font-mono">.md</span>, <span className="font-mono">.txt</span>, or audio to preview.
          </p>
        </div>
      )}
      <ScrollArea className="min-h-0 flex-1">
        <div className="p-4 pb-10">
          {error && <p className="text-sm text-destructive">{error}</p>}
          {!error && loading && !data && (
            <p className="text-sm text-muted-foreground">Loading directory…</p>
          )}
          {data && data.nodes.length === 0 && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              Empty for now. When the assistant creates files under <span className="font-mono">/data/</span>, they
              appear here as real files in the folder above.
            </p>
          )}
          {data?.nodes.map((n) => (
            <TreeBranch key={n.relPath} node={n} depth={0} onOpenFile={openFile} />
          ))}
        </div>
      </ScrollArea>

      <Dialog open={previewOpen} onOpenChange={closePreview}>
        <DialogContent
          showCloseButton
          className="flex max-h-[min(85vh,720px)] w-[calc(100%-1.5rem)] max-w-3xl flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
        >
          {preview?.kind === "text" && (
            <>
              <DialogHeader className="shrink-0 border-b border-border px-6 py-4 pr-12 text-left">
                <DialogTitle className="truncate font-mono text-base">{preview.name}</DialogTitle>
                <DialogDescription className="font-mono text-xs text-muted-foreground">
                  {preview.path}
                </DialogDescription>
              </DialogHeader>
              <div className="min-h-0 flex-1 px-6 py-4">
                {preview.loading && (
                  <p className="text-sm text-muted-foreground">Loading…</p>
                )}
                {preview.error && !preview.loading && (
                  <p className="text-sm text-destructive">{preview.error}</p>
                )}
                {preview.content !== null && !preview.loading && !preview.error && (
                  <ScrollArea className="h-[min(55vh,480px)] rounded-md border border-border bg-muted/20">
                    <div className="p-4">
                      {isMarkdownPath(preview.name) ? (
                        <ChatMarkdown markdown={preview.content} />
                      ) : (
                        <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-foreground">
                          {preview.content}
                        </pre>
                      )}
                    </div>
                  </ScrollArea>
                )}
              </div>
            </>
          )}
          {preview?.kind === "audio" && (
            <>
              <DialogHeader className="shrink-0 border-b border-border px-6 py-4 pr-12 text-left">
                <DialogTitle className="truncate font-mono text-base">{preview.name}</DialogTitle>
                <DialogDescription className="font-mono text-xs text-muted-foreground">
                  {preview.path}
                </DialogDescription>
              </DialogHeader>
              <div className="px-6 py-6">
                <audio
                  key={preview.path}
                  className="w-full"
                  controls
                  preload="metadata"
                  src={audioSrc ?? undefined}
                >
                  Your browser does not support embedded audio. Open the file from the folder on disk.
                </audio>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
