import { LegalPage } from "@/components/storefront/legal-page";
import legalDocuments from "@/lib/legal-documents";

export const metadata = {
  title: "Shipping & Delivery | NextChapter",
  description: "Learn about NextChapter delivery methods, fees and times.",
};

export default function ShippingPolicyPage() {
  return <LegalPage document={legalDocuments.shipping} />;
}
