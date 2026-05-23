"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";

const TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/analytics": "Advanced Analytics",
  "/dashboard/predictions": "Forecasting & Predictions",
  "/dashboard/assistant": "InsightFlow Assistant",
  "/dashboard/settings": "Settings",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const title = TITLES[pathname] || "Dashboard";

  return (
    <div className="min-h-screen bg-surface-dim">
      {/* Atmospheric backdrop glows */}
      <div className="fixed top-0 right-[10%] w-[500px] h-[500px] bg-primary/5 blur-[180px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-[10%] w-[600px] h-[600px] bg-secondary/5 blur-[200px] rounded-full pointer-events-none -z-10" />

      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="md:ml-72 min-h-screen flex flex-col">
        <TopBar title={title} onMenuClick={() => setOpen(true)} />
        <main className="flex-1">{children}</main>
        <footer className="py-md px-lg border-t border-outline-variant/10 flex flex-col md:flex-row justify-between items-center gap-sm">
          <span className="text-body-sm font-bold">InsightFlow AI</span>
          <p className="text-label-caps text-on-surface-variant">
            © 2024 InsightFlow AI · All rights reserved
          </p>
        </footer>
      </div>
    </div>
  );
}
