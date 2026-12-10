import type { Metadata } from "next";
import { Suspense } from "react";
import { Newsreader, Nunito_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });
const nunito = Nunito_Sans({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ligonier Library",
  description: "Internal proof of concept: search and explore Ligonier teaching.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${newsreader.variable} ${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white">
        {/* Every page reads the session cookie, so the whole app renders per request. */}
        <Suspense>{children}</Suspense>
      </body>
    </html>
  );
}
