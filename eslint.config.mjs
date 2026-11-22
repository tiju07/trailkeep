import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  {
    // Vendored copy of the Foundry design system: linted upstream, kept byte-identical here.
    ignores: ["out/**", ".next/**", "node_modules/**", "src/design-system/**", "test-results/**", "playwright-report/**", "artifacts/**", "next-env.d.ts"],
  },
];

export default config;
