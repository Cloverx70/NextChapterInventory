"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock3,
  ShieldCheck,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type LegalSection = {
  id: string;
  title: string;
  content: React.ReactNode;
};

export type LegalDocument = {
  slug: string;
  label: string;
  title: string;
  eyebrow: string;
  description: string;
  updated: string;
  sections: LegalSection[];
};

const documents = [
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "cookie-policy", label: "Cookie Policy" },
  { slug: "terms-and-conditions", label: "Terms & Conditions" },
  { slug: "refund-policy", label: "Refund & Returns" },
  { slug: "shipping-policy", label: "Shipping & Delivery" },
  { slug: "cancellation-policy", label: "Cancellation Policy" },
];

export function LegalPage({ document }: { document: LegalDocument }) {
  const pathname = usePathname();

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#352720]">
      <section className="border-b border-[#E8DED2]">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-8 lg:pb-16">
          <Link
            href="/"
            className="mb-12 inline-flex items-center gap-2 text-sm text-[#806F62] transition hover:text-[#76202B]"
          >
            <ArrowLeft size={15} />
            Back to the bookstore
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-3xl">
              <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#76202B]">
                <span className="h-px w-7 bg-[#76202B]" />
                NextChapter / Legal
              </div>

              <h1 className="font-serif text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                {document.title}
                <span className="text-[#76202B]">.</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-[#76675C] sm:text-lg">
                {document.description}
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-[#E8DED2] pt-5 text-sm text-[#806F62] lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <Clock3 size={17} />
              <span>Last updated: {document.updated}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-20 lg:py-16">
        <aside className="h-fit lg:sticky lg:top-8">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#9A8879]">
            Legal information
          </p>

          <nav className="flex gap-2 overflow-x-auto pb-3 lg:flex-col lg:overflow-visible lg:pb-0">
            {documents.map((item) => {
              const active = pathname === `/${item.slug}`;

              return (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    active
                      ? "bg-[#76202B] text-white shadow-sm"
                      : "text-[#76675C] hover:bg-[#F0E8DE] hover:text-[#352720]"
                  }`}
                >
                  {item.label}
                  {active && <ChevronRight size={15} />}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 hidden rounded-2xl border border-[#E8DED2] bg-white/60 p-5 lg:block">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#F1E5D9] text-[#76202B]">
              <ShieldCheck size={19} />
            </div>
            <h3 className="font-serif text-xl">Questions?</h3>
            <p className="mt-2 text-sm leading-6 text-[#806F62]">
              {"  If something isn't clear, our team is happy to help."}
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#76202B] hover:underline"
            >
              Contact us <ArrowRight size={14} />
            </Link>
          </div>
        </aside>

        <article className="min-w-0">
          <div className="mb-10 flex items-start gap-4 rounded-2xl border border-[#E8DED2] bg-white/65 p-5 sm:p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1E5D9] text-[#76202B]">
              <BookOpen size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A8879]">
                {document.eyebrow}
              </p>
              <p className="mt-2 text-sm leading-7 text-[#76675C]">
                Please read this information carefully. It explains how
                NextChapter operates and what you can expect when using our
                website or placing an order.
              </p>
            </div>
          </div>

          <div className="space-y-10">
            {document.sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-10 border-b border-[#E8DED2] pb-9 last:border-0"
              >
                <div className="mb-4 flex items-baseline gap-4">
                  <span className="font-serif text-sm text-[#B19B87]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-serif text-2xl tracking-tight sm:text-3xl">
                    {section.title}
                  </h2>
                </div>
                <div className="legal-copy space-y-4 text-[15px] leading-8 text-[#76675C]">
                  {section.content}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-2xl bg-[#352720] p-6 text-[#FAF7F2] sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B9A0]">
              {"We're here to help"}
            </p>
            <h3 className="mt-3 font-serif text-3xl">
              Need a little more clarity?
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#D4C5B8]">
              Reach out to us about an order, a policy or anything else
              concerning your NextChapter experience.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FAF7F2] px-5 py-3 text-sm font-semibold text-[#352720] transition hover:bg-white"
            >
              Get in touch <ArrowRight size={15} />
            </Link>
          </div>
        </article>
      </section>
    </main>
  );
}
