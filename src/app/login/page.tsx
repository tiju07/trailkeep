import { ClosedAuthCard } from "@/design-system";
import { MarketingPage } from "@/components/site/MarketingPage";
import { pageMeta } from "@/lib/meta";
import { PRODUCT } from "@/lib/site";

export const metadata = pageMeta("Sign in", "Sign-ins are closed. IntegrityDesk is a read-only demo with simulated data.", "/login/");

export default function Page() {
  return (
    <MarketingPage>
      <div className="container-x grid min-h-[70vh] place-items-center py-16">
        <ClosedAuthCard product={PRODUCT} mode="signin" />
      </div>
    </MarketingPage>
  );
}
