import { notFound } from "next/navigation";
import { FlagDetail } from "@/components/screens/FlagDetail";
import { flags, flagsById } from "@/fixtures/flags";
import { pageMeta } from "@/lib/meta";

export const dynamicParams = false;
export const generateStaticParams = () => flags.map((f) => ({ id: f.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const f = flagsById.get(id);
  return pageMeta(f ? `${f.id}: ${f.title}` : "Flag", f ? `${f.summary} Simulated data.` : "Flag not found.", `/app/exceptions/${id}/`);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const flag = flagsById.get(id);
  if (!flag) notFound();
  return <FlagDetail flag={flag} />;
}
