"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  MessageCircle,
  Send,
} from "lucide-react";

const WHATSAPP_NUMBER = "96181674901";

const reasons = [
  "General Inquiry",
  "Book Availability",
  "Order Status",
  "Shipping & Delivery",
  "Returns & Refunds",
  "Payment Inquiry",
  "Other",
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!reason || !message.trim()) return;

    const whatsappMessage = [
      "Hello NextChapter! 👋",
      "",
      `Name: ${name.trim() || "Not provided"}`,
      `Reason: ${reason}`,
      "",
      "Message:",
      message.trim(),
    ].join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      whatsappMessage,
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#352720]">
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-20">
        <Link
          href="/"
          className="mb-12 inline-flex items-center gap-2 text-sm text-[#806F63] transition hover:text-[#76202B]"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#76202B]/10 text-[#76202B]">
                <MessageCircle size={22} />
              </div>

              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#76202B]">
                We are here to help
              </p>

              <h1 className="max-w-lg font-serif text-5xl leading-[1.12] tracking-tight sm:text-6xl">
                Let's start a conversation.
              </h1>

              <p className="mt-7 max-w-md text-base leading-8 text-[#806F63]">
                Have a question about a book, an order, or anything else? Send
                us a message and we'll get back to you on WhatsApp.
              </p>
            </div>

            <div className="mt-14 border-t border-[#E8DED3] pt-8">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#76202B]">
                  <BookOpen size={19} />
                </div>

                <div>
                  <h2 className="font-medium">
                    A little help goes a long way.
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[#806F63]">
                    Whether you're looking for your next read or need help with
                    an order, we're happy to assist.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8DED3] bg-white p-6 shadow-[0_12px_50px_rgba(53,39,32,0.04)] sm:p-9">
            <div className="mb-8">
              <h2 className="font-serif text-3xl">Send us a message</h2>
              <p className="mt-2 text-sm text-[#958477]">
                Fill in the details below to continue on WhatsApp.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium"
                >
                  Your name <span className="text-[#958477]">(optional)</span>
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-[#E8DED3] bg-[#FAF7F2]/50 px-4 py-3.5 text-sm outline-none transition placeholder:text-[#B3A69B] focus:border-[#76202B] focus:ring-2 focus:ring-[#76202B]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="reason"
                  className="mb-2 block text-sm font-medium"
                >
                  What can we help you with?
                </label>
                <select
                  id="reason"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#E8DED3] bg-[#FAF7F2]/50 px-4 py-3.5 text-sm text-[#352720] outline-none transition focus:border-[#76202B] focus:ring-2 focus:ring-[#76202B]/10"
                >
                  <option value="" disabled>
                    Select a reason
                  </option>
                  {reasons.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-medium"
                >
                  Your message
                </label>
                <textarea
                  id="message"
                  required
                  rows={6}
                  maxLength={1500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="w-full resize-none rounded-xl border border-[#E8DED3] bg-[#FAF7F2]/50 px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-[#B3A69B] focus:border-[#76202B] focus:ring-2 focus:ring-[#76202B]/10"
                />
                <p className="mt-2 text-right text-xs text-[#A99B90]">
                  {message.length}/1500
                </p>
              </div>

              <button
                type="submit"
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#76202B] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#5E1922]"
              >
                <Send size={17} />
                Send on WhatsApp
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>

              <p className="text-center text-xs leading-5 text-[#A99B90]">
                You'll be redirected to WhatsApp to review and send your
                message. Nothing is sent automatically.
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
