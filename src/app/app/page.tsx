import { Dashboard } from "@/components/screens/Dashboard";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("Dashboard", "Open flags by risk, review workload against the daily budget and ingestion health for a fictional QC lab. Simulated data.", "/app/");

export default function Page() {
  return <Dashboard />;
}
