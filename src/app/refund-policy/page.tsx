import { LegalPage } from "@/components/storefront/legal-page";
import legalDocuments from "@/lib/legal-documents";

export const metadata = {
  title: "Refund & Returns | NextChapter",
  description: "Learn about NextChapter's refund and return policy.",
};

export default function RefundPolicyPage() {
  return <LegalPage document={legalDocuments.refunds} />;
}
