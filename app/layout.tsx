import type { Metadata } from "next";
import { Inter, Mitr } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
// Display face for titles; covers Thai as well as Latin.
const mitr = Mitr({ subsets: ["latin", "thai"], weight: ["500", "600"], variable: "--font-mitr" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Lylatier",
  description: "Portfolio of small projects by Lylatier",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${mitr.variable}`}>
        {children}
      </body>
    </html>
  );
}
