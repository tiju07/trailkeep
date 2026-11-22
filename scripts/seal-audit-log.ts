/* Recomputes the stored hashes in src/fixtures/audit-log.ts. Run with `pnpm seal` (Node strips the types). */
import { readFileSync, writeFileSync } from "node:fs";
import { sealChain } from "../src/lib/hashchain.ts";
import { auditRecords } from "../src/fixtures/audit-log.ts";

const file = new URL("../src/fixtures/audit-log.ts", import.meta.url);
const chain = await sealChain(auditRecords);
const body = chain.map((e) => `  "${e.hash}",`).join("\n");
const src = readFileSync(file, "utf8").replace(/ {2}\/\/ seal:start\n[\s\S]*? {2}\/\/ seal:end/, `  // seal:start\n${body}\n  // seal:end`);
writeFileSync(file, src);
console.log(`Sealed ${chain.length} records. Last hash ${chain.at(-1)?.hash}`);
