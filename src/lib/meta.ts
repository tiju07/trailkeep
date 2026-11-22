import type { Metadata } from "next";
import { PRODUCT } from "./site";

/** Per-page metadata with canonical and Open Graph fields filled in consistently. */
export function pageMeta(title: string, description: string, path: string, opts: { noindex?: boolean } = {}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} · ${PRODUCT}`, description, url: path, images: ["/og.png"] },
    ...(opts.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
