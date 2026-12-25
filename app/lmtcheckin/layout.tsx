import type { Metadata } from "next";
import ProjectBar from "@/components/ProjectBar";
import "./lmtcheckin.css";

export const metadata: Metadata = {
  title: "LMT Check-in",
  description: "How the QR check-in website for the LMT camp works, with a demo to try",
};

export default function LMTCheckInLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-checkin min-h-dvh">
      <ProjectBar title="LMT Check-in" />
      {children}
    </div>
  );
}
