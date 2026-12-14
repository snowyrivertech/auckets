import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/LegalPage";
import { REFUND_POLICY } from "@/lib/legal/refunds";

export const metadata: Metadata = {
  title: "Payments & refunds",
  description: REFUND_POLICY.summary,
};

export default function Page() {
  return <LegalPage doc={REFUND_POLICY} path="/refunds" />;
}
