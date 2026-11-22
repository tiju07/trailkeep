import { Badge, GridBackdrop, Logo } from "@/design-system";
import { PRODUCT } from "@/lib/site";

/* Layout for the 1200 x 630 Open Graph image. scripts/og.ts screenshots it into public/og.png. Not indexed. */
export const metadata = { title: "Open Graph image", robots: { index: false, follow: false } };

export default function OgPage() {
  return (
    <main className="relative flex h-[630px] w-[1200px] flex-col justify-between overflow-hidden bg-bg p-16">
      <GridBackdrop />
      <Logo name={PRODUCT} className="text-2xl" />
      <div className="grid gap-6">
        <Badge tone="accent" dot className="w-fit text-sm">
          Interactive demo, simulated data
        </Badge>
        <h1 className="max-w-[980px] text-[68px] font-medium leading-[1.02] tracking-[-0.045em]">Review audit trails by exception, not line by line.</h1>
        <p className="max-w-[860px] text-[24px] leading-snug text-fg-2">One timeline across lab systems, explainable flags, e-signed decisions and a tamper-evident log, for pharmaceutical QC labs.</p>
      </div>
      <p className="font-mono text-[16px] text-fg-muted">Portfolio project by Tiju Lukose. Demonstration, not for GxP use.</p>
    </main>
  );
}
