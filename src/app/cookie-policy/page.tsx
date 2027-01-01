import { LegalPage } from "@/components/storefront/legal-page";
import legalDocuments from "@/lib/legal-documents";

export const metadata = {
  title: "Cookie Policy | NextChapter",
  description: "Learn how NextChapter uses cookies and similar technologies.",
};

export default function CookiePolicyPage() {
  return <LegalPage document={legalDocuments.cookies} />;
}
