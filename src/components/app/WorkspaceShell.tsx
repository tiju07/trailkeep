"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, FlaskConical, Menu, X } from "lucide-react";
import { ABOUT_ME_URL, Logo, ThemeToggle, cn } from "@/design-system";
import { LAB, REVIEWER_ID } from "@/fixtures/world";
import { userName, usersById } from "@/lib/derive";
import { DEMO_NOTICE, PRODUCT } from "@/lib/site";
import { NAV } from "./nav";

/**
 * The /app workspace frame. Same look as the design system AppShell (216 px sidebar, 48 px top bar),
 * but the navigation is made of real links so it works with the keyboard, middle-click and the back button.
 * Logged in docs/DESIGN_SYSTEM_REQUESTS.md: AppShell could render NavItem.href as links.
 */
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/app/";
  // The menu belongs to the page it was opened on, so navigating closes it without an effect.
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menuOpen = menuFor === pathname;

  const activeId = [...NAV].reverse().find((n) => (n.href === "/app/" ? pathname === "/app/" || pathname === "/app" : pathname.startsWith(n.href.slice(0, -1))))?.id ?? "dashboard";
  const reviewer = usersById.get(REVIEWER_ID);

  const links = (
    <ul className="grid gap-0.5">
      {NAV.map((item) => {
        const active = item.id === activeId;
        return (
          <li key={item.id}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-md px-2 text-[13px] font-medium transition-colors duration-100 lg:h-8",
                active ? "bg-surface-3 text-fg" : "text-fg-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              <span className="grid size-4 place-items-center opacity-80 [&>svg]:size-4" aria-hidden>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
              {item.badge ? (
                <span className="ml-auto rounded-sm bg-surface-3 px-1.5 text-[11px] tabular text-fg-muted">
                  {item.badge}
                  <span className="sr-only"> active flags</span>
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="min-h-dvh bg-bg text-[14px] text-fg-2">
      <a href="#app-main" className="sr-only z-50 rounded-md bg-surface px-3 py-2 text-sm text-fg shadow-pop focus:not-sr-only focus:fixed focus:left-4 focus:top-3">
        Skip to content
      </a>
      <div className="border-b border-line bg-accent-soft/60 text-accent-ink">
        <p className="flex min-h-9 flex-wrap items-center justify-center gap-x-2 px-4 py-1.5 text-center text-[12.5px]">
          <FlaskConical className="size-3.5 shrink-0" aria-hidden />
          <span className="font-medium">Demo workspace, simulated data.</span>
          <span>Not for GxP use. Nothing you do here is saved.</span>
        </p>
      </div>
      <div className="lg:grid lg:grid-cols-[216px_minmax(0,1fr)]">
        <div className="hidden border-r border-line bg-bg-subtle lg:block">
        <aside className="sticky top-0 flex h-dvh flex-col gap-4 px-3 py-4">
          <Link href="/" className="rounded-sm px-2" aria-label={`${PRODUCT} home`}>
            <Logo name={PRODUCT} />
          </Link>
          <nav aria-label="Workspace">{links}</nav>
          <div className="mt-auto grid gap-1 rounded-md border border-line bg-surface px-3 py-2.5">
            <span className="label">Signed in as</span>
            <span className="text-[13px] font-medium text-fg">{userName(REVIEWER_ID)}</span>
            <span className="text-[12px] text-fg-muted">{reviewer?.role}, demo identity</span>
          </div>
        </aside>
        </div>
        <div className="flex min-h-dvh min-w-0 flex-col">
          <header className="sticky top-0 z-30 border-b border-line backdrop-blur-xl" style={{ background: "var(--nav-bg)" }}>
            <div className="flex h-12 items-center gap-2 px-3 sm:px-5">
              <button
                type="button"
                className="inline-grid size-11 place-items-center rounded-md text-fg-2 hover:bg-surface-2 lg:hidden"
                aria-expanded={menuOpen}
                aria-controls="workspace-menu"
                onClick={() => setMenuFor(menuOpen ? null : pathname)}
              >
                {menuOpen ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
                <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
              </button>
              <Link href="/" className="rounded-sm lg:hidden" aria-label={`${PRODUCT} home`}>
                <Logo name={PRODUCT} />
              </Link>
              <span className="hidden truncate text-[13px] text-fg-muted lg:inline">{LAB}</span>
              <div className="ml-auto flex items-center gap-1 sm:gap-2">
                <Link href="/" className="hidden h-8 items-center rounded-md px-2 text-[13px] text-fg-muted hover:text-fg sm:inline-flex">
                  Walkthrough
                </Link>
                <a href={ABOUT_ME_URL} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-1 rounded-md px-2 text-[13px] text-fg-2 hover:text-fg sm:h-8">
                  About me <ArrowUpRight className="size-3.5" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <ThemeToggle className="size-11 sm:size-8" />
              </div>
            </div>
            {menuOpen ? (
              <nav id="workspace-menu" aria-label="Workspace" className="border-t border-line px-3 py-2 lg:hidden">
                {links}
              </nav>
            ) : null}
          </header>
          <main id="app-main" className="@container flex-1 px-4 py-5 sm:px-6">
            {children}
          </main>
          <footer className="border-t border-line px-4 py-5 text-[12.5px] text-fg-muted sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>
                {PRODUCT} demo. {DEMO_NOTICE} Sign-ups and sign-ins are closed.
              </p>
              <div className="flex gap-4">
                <Link href="/" className="hover:text-fg">
                  Home
                </Link>
                <a href={ABOUT_ME_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-fg">
                  About me <ArrowUpRight className="size-3.5" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
