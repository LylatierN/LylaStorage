import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KU Open House",
  description: "Slides for KU Engineering Open House 2025",
};

export default function OpenhouseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
