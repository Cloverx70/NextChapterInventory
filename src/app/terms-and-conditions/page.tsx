import { LegalPage } from "@/components/storefront/legal-page";
import legalDocuments from "@/lib/legal-documents";

export const metadata = {
  title: "Terms & Conditions | NextChapter",
  description: "Read the terms and conditions for using NextChapter.",
};

export default function TermsAndConditionsPage() {
  return <LegalPage document={legalDocuments.terms} />;
}
