import type { Metadata } from "next";
import ProjectBar from "@/components/ProjectBar";
import "./calendar.css";

export const metadata: Metadata = {
  title: "KU Calendar",
  description: "Turn Kasetsart University's academic calendar PDF into a calendar for your program and year",
};

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-calendar min-h-dvh">
      <ProjectBar title="KU Calendar" />
      {children}
    </div>
  );
}
