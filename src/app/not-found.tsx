import { ABOUT_ME_URL, LinkButton } from "@/design-system";
import { MarketingPage } from "@/components/site/MarketingPage";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <MarketingPage>
      <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div className="grid justify-items-center gap-4">
          <span className="label">Error 404</span>
          <h1 className="text-balance text-[clamp(2rem,4vw,3rem)] leading-tight tracking-[-0.035em]">This page is not in the record.</h1>
          <p className="max-w-md text-pretty text-fg-2">The link may be old or mistyped. Nothing was changed, and no audit trail entry was written.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <LinkButton href="/" size="lg">
              Back to home
            </LinkButton>
            <LinkButton href="/app/" variant="outline" size="lg">
              Explore the app
            </LinkButton>
            <LinkButton href={ABOUT_ME_URL} variant="ghost" size="lg">
              About me
            </LinkButton>
          </div>
        </div>
      </div>
    </MarketingPage>
  );
}
