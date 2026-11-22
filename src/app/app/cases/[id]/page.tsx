import { notFound } from "next/navigation";
import { CaseView } from "@/components/screens/CaseView";
import { cases, casesById } from "@/fixtures/cases";
import { pageMeta } from "@/lib/meta";

export const dynamicParams = false;
export const generateStaticParams = () => cases.map((c) => ({ id: c.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const c = casesById.get(id);
  return pageMeta(c ? `${c.id}: ${c.title}` : "Case", c ? `${c.summary} Simulated data.` : "Case not found.", `/app/cases/${id}/`);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const c = casesById.get(id);
  if (!c) notFound();
  return <CaseView c={c} />;
}
