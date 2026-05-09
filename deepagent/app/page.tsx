"use client"

import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable"
import { ChatPane } from "@/components/chat-pane"
import { WorkspaceFilesPane } from "@/components/workspace-files-pane"
import { DemoSessionBar } from "@/components/demo-session-bar"

export default function Home() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <DemoSessionBar />
      <div className="min-h-0 flex-1">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={42} minSize={28}>
            <ChatPane />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={58} minSize={32}>
            <WorkspaceFilesPane />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}
