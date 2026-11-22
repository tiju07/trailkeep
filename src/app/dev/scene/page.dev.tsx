"use client";

/* Dev-only scene preview (page.dev.tsx is only a page under `next dev`, see next.config.ts).
 * /dev/scene?i=3&t=4000&compact=1 renders one scene at one moment, unscaled, for measuring cursor targets and frame screenshots. */
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { buildScenes } from "@/components/walkthrough/scenes";
import { useSceneData } from "@/components/walkthrough/useSceneData";

export default function ScenePreview() {
  const sp = useSearchParams();
  const i = Number(sp.get("i") ?? 0);
  const t = Number(sp.get("t") ?? 0);
  const compact = sp.get("compact") === "1";
  const { signed, chain } = useSceneData();
  const scenes = useMemo(() => buildScenes(signed, chain), [signed, chain]);
  const scene = scenes[i];
  if (!scene) return null;
  const w = compact ? 420 : 1120;
  const h = (compact ? 700 : 680) - 40;
  return (
    <div className="p-4">
      <div data-scene-root data-ready={chain ? "1" : "0"} className="relative overflow-hidden border border-line" style={{ width: w, height: h }}>
        {scene.render({ t, duration: scene.duration, progress: t / scene.duration, compact })}
      </div>
    </div>
  );
}
