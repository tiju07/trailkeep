import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const [out, cols, width, ...files] = process.argv.slice(2);
const imgs = files.map((f) => `<figure><img src="data:image/png;base64,${readFileSync(f).toString("base64")}"><figcaption>${f.split("/").pop()}</figcaption></figure>`).join("");
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: Number(width), height: 800 } });
await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;background:#888;font:11px sans-serif}img{width:100%;display:block}figure{margin:0}</style>${imgs}`);
await p.screenshot({ path: out, fullPage: true }); await b.close();
