"use client";

import dynamic from "next/dynamic";

/** Reserves the walkthrough's space so the hero never shifts while the scenes load. */
function Placeholder() {
  return (
    <div aria-hidden className="w-full">
      <div className="aspect-[1120/680] w-full max-w-[1120px] rounded-xl border border-line-strong bg-bg-subtle max-[599px]:aspect-[420/700]" />
      <div className="h-[178px] max-[599px]:h-[262px]" />
    </div>
  );
}

const WalkthroughDemo = dynamic(() => import("./WalkthroughDemo"), { ssr: false, loading: Placeholder });

export function LazyWalkthrough() {
  return <WalkthroughDemo />;
}
