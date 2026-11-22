import { AuditLog } from "@/components/screens/AuditLog";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("Audit log", "Hash-chained audit log with a real SHA-256 chain check in the browser and a tamper demonstration.", "/app/audit/");

export default function Page() {
  return <AuditLog />;
}
