/* Post-build: writes out/_headers with a strict Content-Security-Policy per HTML page.
 * Every inline <script> in a page is hashed (SHA-256) into that page's script-src, so no 'unsafe-inline' is needed
 * for scripts. style-src keeps 'unsafe-inline' because React renders style attributes (animation transforms,
 * chart widths) that cannot be hashed. Multiple matching rules are joined by Cloudflare, so the CSP is only set
 * on exact page paths, never on /*. */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";
const base = readFileSync(join(OUT, "_headers"), "utf8").trimEnd();
const pages = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".html")) pages.push(p);
  }
};
walk(OUT);

const policy = (hashes) =>
  [
    "default-src 'self'",
    `script-src 'self' ${hashes.map((h) => `'sha256-${h}'`).join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

const rules = [];
let longest = 0;
for (const file of pages.sort()) {
  const html = readFileSync(file, "utf8");
  const hashes = [...new Set([...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => createHash("sha256").update(m[1]).digest("base64")))];
  const rel = "/" + relative(OUT, file).split(sep).join("/");
  const paths = rel.endsWith("/index.html") ? [rel.slice(0, -"index.html".length)] : [rel, rel.replace(/\.html$/, "")];
  const line = `  Content-Security-Policy: ${policy(hashes)}`;
  longest = Math.max(longest, line.length);
  for (const p of paths) rules.push(`${p}\n${line}`);
}
if (rules.length + 2 > 100) throw new Error(`Too many _headers rules for Cloudflare Pages: ${rules.length + 2}`);
if (longest > 2000) throw new Error(`A _headers line is ${longest} characters, over the 2,000 limit`);
writeFileSync(join(OUT, "_headers"), `${base}\n\n${rules.join("\n\n")}\n`);
console.log(`CSP written for ${pages.length} pages (${rules.length} rules, longest line ${longest} chars)`);
