import { SiteFooter } from "@/design-system";
import { DEMO_NOTICE, PRODUCT } from "@/lib/site";

export function Footer() {
  return (
    <SiteFooter
      name={PRODUCT}
      tagline={`Audit-trail review by exception for pharmaceutical QC labs. ${DEMO_NOTICE} Sign-ups and sign-ins are closed.`}
      links={[
        { label: "Demo", href: "/#demo" },
        { label: "Explore the app", href: "/app/" },
        { label: "FAQ", href: "/#faq" },
        { label: "Sign in", href: "/login/" },
      ]}
    />
  );
}
