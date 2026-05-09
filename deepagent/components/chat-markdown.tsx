"use client"

import Markdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"

const components: Partial<Components> = {
  h1: ({ children, ...props }) => (
    <h1 className="mt-3 mb-2 text-xl font-semibold tracking-tight text-foreground first:mt-0" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => (
    <h2 className="mt-3 mb-2 text-lg font-semibold tracking-tight text-foreground first:mt-0" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 className="mt-2 mb-1.5 text-base font-semibold text-foreground first:mt-0" {...props}>
      {children}
    </h3>
  ),
  p: ({ children, ...props }) => (
    <p className="mb-2 text-base leading-relaxed text-foreground last:mb-0" {...props}>
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul
      className="mb-2 ml-4 list-disc space-y-1.5 text-base text-foreground marker:text-muted-foreground"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol
      className="mb-2 ml-4 list-decimal space-y-1.5 text-base text-foreground marker:text-muted-foreground"
      {...props}
    >
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="leading-relaxed" {...props}>
      {children}
    </li>
  ),
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="mb-2 border-l-2 border-muted-foreground/35 pl-3 text-base italic text-muted-foreground"
      {...props}
    >
      {children}
    </blockquote>
  ),
  a: ({ href, children, ...props }) => (
    <a
      href={href}
      className="font-medium text-primary underline underline-offset-2 hover:opacity-90"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    >
      {children}
    </a>
  ),
  hr: (props) => <hr className="my-3 border-border" {...props} />,
  table: ({ children, ...props }) => (
    <div className="mb-2 max-w-full overflow-x-auto">
      <table className="w-full min-w-[12rem] border-collapse border border-border text-left text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  thead: (props) => <thead className="bg-muted/60" {...props} />,
  th: (props) => <th className="border border-border px-2 py-1.5 font-medium" {...props} />,
  td: (props) => <td className="border border-border px-2 py-1.5 align-top" {...props} />,
  tr: (props) => <tr {...props} />,
  tbody: (props) => <tbody {...props} />,
  pre: ({ children, ...props }) => (
    <pre
      className="mb-2 mt-1 overflow-x-auto rounded-md border border-border bg-muted/60 p-3 font-mono text-sm leading-relaxed"
      {...props}
    >
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const isBlock = Boolean(className?.startsWith("language-"))
    if (isBlock) {
      return (
        <code
          className={cn("block font-mono text-sm leading-relaxed text-foreground whitespace-pre", className)}
          {...props}
        >
          {children}
        </code>
      )
    }
    return (
      <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground" {...props}>
        {children}
      </code>
    )
  },
  strong: (props) => <strong className="font-semibold text-foreground" {...props} />,
  em: (props) => <em className="italic" {...props} />,
}

type ChatMarkdownProps = {
  markdown: string
  className?: string
}

export function ChatMarkdown({ markdown, className }: ChatMarkdownProps) {
  if (markdown === "") return null
  return (
    <div className={cn("chat-markdown min-w-0 text-foreground [&>*:first-child]:mt-0", className)}>
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </Markdown>
    </div>
  )
}
