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
  // md and up: header, cards, VRAM bar and menu are one pinned block.
  // Below md that block would fill the screen, so it is dissolved (`contents`): header, cards and VRAM bar scroll away
  // and only the History / Logs menu stays pinned, so Logs is always one tap away.
  return (
    <div className="min-h-screen bg-muted/30 max-md:pt-[env(safe-area-inset-top)]">
      <div className="bg-background/95 backdrop-blur max-md:contents md:sticky md:top-0 md:z-30 md:border-b">
        <div className="mx-auto max-w-[1800px] md:px-6 max-md:contents">
          <div className="px-3 md:px-0">{header}</div>
          <div className="px-3 md:px-0">{summary}</div>
          <div className="px-3 pt-2 md:px-0">{actions}</div>
          <div className="px-3 pt-2 max-md:sticky max-md:top-0 max-md:z-30 max-md:mt-2 max-md:border-b max-md:bg-background/95 max-md:backdrop-blur md:px-0">{menu}</div>
        </div>
      </div>
      <main className="mx-auto grid max-w-[1800px] gap-4 px-3 pt-4 pb-10 md:px-6">{children}</main>
    </div>
  )
}
