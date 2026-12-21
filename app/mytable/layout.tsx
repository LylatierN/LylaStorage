import type { Metadata } from "next";
import ProjectBar from "@/components/ProjectBar";
import "./mytable.css";

export const metadata: Metadata = {
  title: "MyTable",
  description: "Build a weekly class timetable and save it as an image",
};

export default function MyTableLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-mytable min-h-dvh">
      <ProjectBar title="MyTable" />
      {children}
    </div>
  );
}
