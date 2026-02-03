import "./../../styles/globals.css";

import { AnimatePresence } from "framer-motion";
import type { Metadata } from "next";
import Sidebar from "@/components/Sidebar";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Home",
  description: "Home",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`antialiased relative flex text-primary-text bg-section-bg font-urbanist`}
      >
        <Sidebar />
        <Toaster position="bottom-right" />
        <AnimatePresence mode="wait">{children}</AnimatePresence>
      </body>
    </html>
  );
}
