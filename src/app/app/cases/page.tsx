import { CaseList } from "@/components/screens/CaseView";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("Cases", "Investigation cases opened from confirmed flags. Simulated data.", "/app/cases/");

export default function Page() {
  return <CaseList />;
}
