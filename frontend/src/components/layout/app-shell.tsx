import type { ReactNode } from "react"

interface Props {
  header: ReactNode
  summary: ReactNode      // the cards that stay visible
  actions: ReactNode      // the VRAM bar, pinned between the cards and the menu
  menu: ReactNode         // the main tab bar that stays visible
  children: ReactNode     // scrolling content
}

/** Page layout: header, summary cards, VRAM bar and main menu are pinned together; only the content scrolls. */
export function AppShell({ header, summary, actions, menu, children }: Props) {
  return (
    <div className="min-h-screen bg-muted/30">
      <div className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-[1800px] px-6">
          {header}
          {summary}
          <div className="pt-2">{actions}</div>
          <div className="pt-2">{menu}</div>
        </div>
      </div>
      <main className="mx-auto grid max-w-[1800px] gap-4 px-6 pt-4 pb-10">{children}</main>
    </div>
  )
}
