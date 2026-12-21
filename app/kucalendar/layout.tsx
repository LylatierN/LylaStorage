import ProjectBar from "@/components/ProjectBar";
import "./calendar.css";

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-calendar min-h-dvh">
      <ProjectBar title="KU Calendar" home={false} />
      {children}
    </div>
  );
}
