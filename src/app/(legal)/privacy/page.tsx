import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/LegalPage";
import { PRIVACY_POLICY } from "@/lib/legal/privacy";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: PRIVACY_POLICY.summary,
};

export default function Page() {
  return <LegalPage doc={PRIVACY_POLICY} path="/privacy" />;
}
