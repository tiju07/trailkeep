import { Regulations } from "@/components/screens/Regulations";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("Regulations", "Search a small regulation knowledge base by keyword, vector, hybrid or graph, with a graph neighbourhood view. Simulated scores.", "/app/regulations/");

export default function Page() {
  return <Regulations />;
}
