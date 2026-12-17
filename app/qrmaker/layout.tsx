import type { Metadata } from "next";
import ProjectBar from "@/components/ProjectBar";
import "./qrmaker.css";

export const metadata: Metadata = {
  title: "QR Maker",
  description: "Generate QR codes for links, Wi-Fi, email, phone and SMS",
};

export default function QRMakerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-qrmaker min-h-dvh">
      <ProjectBar title="QR Maker" />
      {children}
    </div>
  );
}
