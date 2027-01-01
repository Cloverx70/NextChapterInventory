import { LegalPage } from "@/components/storefront/legal-page";
import legalDocuments from "@/lib/legal-documents";

export const metadata = {
  title: "Cancellation Policy | NextChapter",
  description: "Learn how to cancel a NextChapter order.",
};

export default function CancellationPolicyPage() {
  return <LegalPage document={legalDocuments.cancellation} />;
}
