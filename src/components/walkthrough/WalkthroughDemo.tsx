"use client";

import { useMemo } from "react";
import { Walkthrough } from "@/design-system";
import { buildScenes } from "./scenes";
import { useSceneData } from "./useSceneData";

export default function WalkthroughDemo() {
  const { signed, chain } = useSceneData();
  const scenes = useMemo(() => buildScenes(signed, chain), [signed, chain]);
  return <Walkthrough scenes={scenes} url="integritydesk.example.com/app" />;
}
