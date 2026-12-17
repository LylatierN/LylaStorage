import type { Metadata } from "next";
import ProjectBar from "@/components/ProjectBar";
import "./rtnotes.css";

export const metadata: Metadata = {
  title: "RTnotes",
  description: "A markdown editor that renders as you type",
};

export default function RTnotesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-rtnotes flex flex-col h-dvh">
      <ProjectBar title="RTnotes" />
      {children}
    </div>
  );
}
