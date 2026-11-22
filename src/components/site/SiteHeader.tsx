"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ABOUT_ME_URL, LinkButton, Logo, ThemeToggle, cn } from "@/design-system";
import { PRODUCT } from "@/lib/site";

const LINKS = [
  { label: "Demo", href: "/#demo" },
  { label: "How it works", href: "/#how" },
  { label: "Features", href: "/#features" },
  { label: "FAQ", href: "/#faq" },
];

/**
 * Local copy of the design system SiteNav with one addition: a quiet "Sign in" link.
 * Logged in docs/DESIGN_SYSTEM_REQUESTS.md so SiteNav can grow a `secondary` slot upstream.
 */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={cn("sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300", scrolled ? "border-line" : "border-transparent")}
      style={{ background: "var(--nav-bg)" }}
    >
      <div className="container-x flex h-14 items-center justify-between gap-4">
        <Link href="/" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent" aria-label={`${PRODUCT} home`}>
          <Logo name={PRODUCT} />
        </Link>
        <nav aria-label="Site" className="hidden items-center gap-6 text-sm lg:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-fg-2 transition-colors hover:text-fg">
              {l.label}
            </a>
          ))}
          <a href={ABOUT_ME_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-fg-2 transition-colors hover:text-fg">
            About me
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link href="/login/" className="hidden h-8 items-center rounded-md px-2 text-[13px] text-fg-muted hover:text-fg sm:inline-flex">
            Sign in
          </Link>
          <ThemeToggle className="size-11 sm:size-8" />
          <LinkButton href={ABOUT_ME_URL} variant="outline" size="sm" className="h-11 sm:h-8 lg:hidden">
            About me
          </LinkButton>
          <LinkButton href="/#demo" variant="solid" size="sm" className="hidden sm:inline-flex">
            Watch the demo
          </LinkButton>
        </div>
      </div>
    </header>
  );
}
