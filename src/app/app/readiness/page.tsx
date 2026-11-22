import { Readiness } from "@/components/screens/Readiness";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("Inspection readiness", "Gap report between regulator themes and a synthetic SOP library, with mock inspector questions. Simulated data.", "/app/readiness/");

export default function Page() {
  return <Readiness />;
}
