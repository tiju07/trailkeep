import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { themeInitScript } from "@/design-system/components/theme";
import { PRODUCT, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${PRODUCT}: audit-trail review by exception for QC labs`, template: `%s · ${PRODUCT}` },
  description:
    "Interactive demo of an audit-trail analytics desk for pharmaceutical quality control labs: one timeline across systems, explainable flags, e-signed decisions and an investigation agent. Simulated data.",
  applicationName: PRODUCT,
  openGraph: { type: "website", siteName: PRODUCT, images: [{ url: "/og.png", width: 1200, height: 630, alt: `${PRODUCT} product walkthrough` }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#08090a" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-accent="cyan" suppressHydrationWarning>
      <body>
        {/* Sets the saved theme before first paint so there is no flash. Hashed into the CSP by scripts/csp.mjs. It is
            first in <body>, not in a hand-written <head>: that caused an intermittent React #418 on another demo. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
      </body>
    </html>
  );
}
