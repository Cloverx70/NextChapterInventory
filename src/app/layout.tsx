import "@/styles/globals.css";

import type { Metadata } from "next";
import Providers from "@/providers/providers";

export const metadata: Metadata = {
  title: {
    default: "Next Chapter",
    template: "%s | Next Chapter",
  },
  icons: {
    icon: "./NextChapterIcon.png",
    apple: "./NextChapterIcon.png",
  },
  openGraph: {
    title: "NextChapter | Your Next Great Read",
    description:
      "Discover your next great read. Explore our collection at NextChapter.",
    siteName: "NextChapter",
    type: "website",
    images: ["/NextChapterOpenGraph.png"],
  },
  description: "Next Chapter bookstore and inventory management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="
          min-h-screen
          bg-custom-primary-bg
          font-urbanist
          text-primary-text
          antialiased
        "
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
