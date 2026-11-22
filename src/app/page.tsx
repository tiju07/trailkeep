import { ArrowRight, BookOpenCheck, FileSignature, GitCompareArrows, Link2, ListChecks, Microscope, ScanSearch, ShieldCheck, Timer, Workflow } from "lucide-react";
import { ABOUT_ME_URL, Badge, CtaBand, Faq, FeatureGrid, Hero, LinkButton, Section, StackMarquee } from "@/design-system";
import { MarketingPage } from "@/components/site/MarketingPage";
import { Architecture } from "@/components/site/Architecture";
import { LazyWalkthrough } from "@/components/walkthrough/LazyWalkthrough";
import { pageMeta } from "@/lib/meta";

export const metadata = {
  ...pageMeta(
    "Audit-trail review by exception for QC labs",
    "Interactive demo of an audit-trail analytics desk for pharmaceutical quality control labs: one timeline across systems, explainable flags, e-signed decisions and an investigation agent. Simulated data.",
    "/",
  ),
  title: { absolute: "IntegrityDesk: audit-trail review by exception for QC labs" },
};

const steps = [
  { icon: <Workflow />, title: "Ingest every audit trail", body: "Exports from chromatography systems, LIMS and instrument logs are mapped into one common event model, with clocks aligned." },
  { icon: <ScanSearch />, title: "Detect and rank", body: "Explainable rules and an anomaly score turn millions of entries into a short queue, ranked by risk." },
  { icon: <FileSignature />, title: "Review by exception", body: "A reviewer sees the evidence across systems, then confirms or dismisses with a reason and an e-signature." },
  { icon: <Microscope />, title: "Investigate", body: "An agent drafts hypotheses, citations and a CAPA plan. QA reviews and signs before anything takes effect." },
];

const features = [
  { icon: <GitCompareArrows />, title: "One timeline across systems", body: "Swim lanes per system on a single time axis, with clock offsets estimated from paired events and marked with a confidence level.", tag: "Timeline" },
  { icon: <ListChecks />, title: "Explainable flags", body: "Each flag lists the rules that fired, the evidence for each, and how much came from rules versus the model.", tag: "Detection" },
  { icon: <FileSignature />, title: "E-signed decisions", body: "Confirm, dismiss or escalate with a required reason. The signature shows printed name, date and time, and meaning.", tag: "Part 11 style" },
  { icon: <Link2 />, title: "Tamper-evident audit log", body: "Every action is chained with SHA-256. A change to any record breaks the chain at that record.", tag: "Integrity" },
  { icon: <BookOpenCheck />, title: "Checked citations", body: "The agent can only cite passages that exist in the knowledge base, and every citation shows its source.", tag: "GraphRAG" },
  { icon: <Timer />, title: "Inspection readiness", body: "Regulator themes compared with your SOPs, with gaps highlighted and practice questions answered from your own records.", tag: "Readiness" },
];

const decisions = [
  { title: "Rules first, model second", body: "Deterministic rules carry most of the risk score so every flag can be explained in plain words. The anomaly model adds ranking, not verdicts." },
  { title: "The agent never writes", body: "The investigation agent has read access and a drafting tool. Decisions, signatures and record changes stay with people." },
  { title: "On-premises model", body: "Lab data does not leave the site. The language model is served by vLLM inside the lab's own Kubernetes cluster." },
  { title: "Hash chain over the app's own log", body: "IntegrityDesk's actions are chained so its own history can be checked, independent of the source systems' audit trails." },
];

const faq = [
  { q: "Is this a real product?", a: "No. It is a portfolio project that shows how such a product would work. The workspace and the walkthrough run on simulated data in your browser. Nothing is connected to a real lab system." },
  { q: "Is the data real?", a: "No. Northgate Labs Unit 3, its people, instruments, batches and records are invented. Regulation excerpts are short quotes checked against the public source, or clearly labelled paraphrases." },
  { q: "Can I use it?", a: "You can explore every screen, filter the queue, open timelines, sign decisions and verify the hash chain. Actions are simulated, nothing is saved, and sign-ups are closed." },
  { q: "Is it validated or Part 11 compliant?", a: "No. It demonstrates Part 11 style controls such as e-signatures with a reason and a tamper-evident log. It is a demonstration and not for GxP use." },
  { q: "What does it cost to run?", a: "Nothing. The site is a set of static files on a free host. There is no server, database, model or paid API behind it." },
  { q: "Who built it?", a: "Tiju Lukose, as part of a series of portfolio projects. The About me link has more about the work and how to get in touch." },
];

const stack = ["FastAPI", "LangGraph", "PostgreSQL", "pgvector", "vLLM", "Kubernetes", "Next.js", "React", "TypeScript", "Tailwind CSS", "Web Crypto SHA-256"];

export default function Page() {
  return (
    <MarketingPage>
      <Hero
        eyebrow={
          <Badge tone="accent" dot>
            Interactive demo, simulated data
          </Badge>
        }
        title="Review audit trails by exception, not line by line."
        lede="IntegrityDesk puts every lab system on one timeline, ranks what needs a human, and keeps each decision signed and tamper-evident. This demo runs on simulated data in your browser."
        actions={
          <>
            <LinkButton href="#demo" size="lg" variant="primary">
              Watch the walkthrough
            </LinkButton>
            <LinkButton href="/app/" size="lg" variant="outline" trailing={<ArrowRight className="size-4" aria-hidden />}>
              Explore the app
            </LinkButton>
          </>
        }
      >
        <div id="demo" className="scroll-mt-20">
          <LazyWalkthrough />
        </div>
      </Hero>

      <StackMarquee items={stack} label="Designed around" />

      <Section id="how" label="How it works" title="From raw exports to a signed decision." lede="Four steps, each one visible in the product.">
        <FeatureGrid items={steps} columns={4} />
      </Section>

      <Section id="features" label="What it does" title="Built for the reviewer's real day." lede="Fewer lines to read, more context for each one, and a record you can defend in an inspection.">
        <FeatureGrid items={features} columns={3} />
      </Section>

      <Section id="architecture" label="Under the hood" title="How the full system is designed." lede="The design below is the intended production system. The public demo runs on simulated data only, so none of these services run here.">
        <div className="grid gap-10">
          <Architecture />
          <div className="hairline grid-cols-1 md:grid-cols-2">
            {decisions.map((d) => (
              <div key={d.title} className="grid content-start gap-2 p-7">
                <h3 className="flex items-center gap-2 text-[1.02rem] tracking-[-0.015em]">
                  <ShieldCheck className="size-4 text-accent-ink" aria-hidden />
                  {d.title}
                </h3>
                <p className="text-sm leading-relaxed text-fg-muted">{d.body}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="faq" label="FAQ" title="Honest answers.">
        <Faq items={faq} />
      </Section>

      <CtaBand
        title="Built by Tiju Lukose"
        body="A portfolio project about data integrity in regulated labs. Explore the workspace, or read more about the person who built it."
        actions={
          <>
            <LinkButton href={ABOUT_ME_URL} size="lg" variant="primary">
              About me
            </LinkButton>
            <LinkButton href="/app/" size="lg" variant="outline">
              Explore the app
            </LinkButton>
          </>
        }
      />
    </MarketingPage>
  );
}
