import { LegalPage } from "@/components/storefront/legal-page";
import legalDocuments from "@/lib/legal-documents";

export const metadata = {
  title: "Privacy Policy | NextChapter",
  description: "Learn how NextChapter handles your personal information.",
};

export default function PrivacyPolicyPage() {
  return <LegalPage document={legalDocuments.privacy} />;
}
