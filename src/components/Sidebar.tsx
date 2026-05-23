"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "./Icon";

const NAV = [
  { href: "/dashboard", icon: "dashboard", label: "Dashboard" },
  { href: "/dashboard/analytics", icon: "analytics", label: "Analytics" },
  { href: "/dashboard/predictions", icon: "online_prediction", label: "Predictions" },
  { href: "/dashboard/assistant", icon: "psychology", label: "AI Assistant" },
  { href: "/dashboard/settings", icon: "settings", label: "Settings" },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface MeUser {
  fullName: string;
  email: string;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<MeUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d.user))
      .catch(() => setUser(null));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-72 py-lg
          bg-surface-container-low/60 backdrop-blur-xl
          border-r border-outline-variant/30
          flex flex-col
          transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        {/* Logo */}
        <div className="px-lg mb-xl flex items-center gap-md">
          <div className="w-9 h-9 rounded-lg intelligence-gradient flex items-center justify-center flex-shrink-0">
            <Icon name="psychology" filled className="text-on-primary" />
          </div>
          <h1 className="text-headline-md font-bold tracking-tight text-primary">
            InsightFlow AI
          </h1>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-md space-y-xs">
          {NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-md py-sm px-md rounded-r-full transition-all duration-200 ${
                  active
                    ? "bg-primary/10 text-primary border-r-2 border-primary translate-x-1"
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/20"
                }`}
              >
                <Icon
                  name={item.icon}
                  filled={active}
                  className={active ? "text-primary" : ""}
                />
                <span className="text-label-caps font-label-caps">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        <div className="mt-auto px-lg pt-lg border-t border-outline-variant/10">
          <div className="flex items-center gap-md mb-md">
            <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
              <Icon name="person" className="text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-body-sm font-bold text-on-surface truncate">
                {user?.fullName || "Enterprise User"}
              </p>
              <p className="text-label-caps text-on-surface-variant truncate">
                GLOBAL ADMIN
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-sm py-sm px-md rounded-lg text-on-surface-variant hover:text-error hover:bg-error/5 transition-colors text-body-sm"
          >
            <Icon name="logout" className="text-base" />
            <span className="text-label-caps">Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
