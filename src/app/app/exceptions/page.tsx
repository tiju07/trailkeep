import { ExceptionQueue } from "@/components/screens/ExceptionQueue";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("Exceptions", "Risk-ranked exception queue with rule and model contributions. Simulated data.", "/app/exceptions/");

export default function Page() {
  return <ExceptionQueue />;
}
