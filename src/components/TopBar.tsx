"use client";

import Link from "next/link";
import Icon from "./Icon";

interface TopBarProps {
  title: string;
  onMenuClick: () => void;
}

export default function TopBar({ title, onMenuClick }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-surface-dim/40 backdrop-blur-md border-b border-outline-variant/20">
      <div className="flex items-center justify-between px-lg py-md">
        <div className="flex items-center gap-md min-w-0">
          <button
            onClick={onMenuClick}
            className="md:hidden p-xs text-primary hover:bg-primary/10 rounded-lg transition-colors"
            aria-label="Open menu"
          >
            <Icon name="menu" />
          </button>
          <h2 className="text-headline-md font-bold tracking-tight text-primary truncate">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-sm">
          <Link
            href="/dashboard/assistant"
            className="hidden sm:flex items-center gap-xs px-md py-xs rounded-full bg-surface-bright/10 border border-outline-variant/20 text-primary hover:bg-primary/10 transition-all text-label-caps"
          >
            <Icon name="auto_awesome" className="text-base" />
            Quick AI
          </Link>
          <button
            className="p-xs text-on-surface-variant hover:text-primary hover:bg-surface-bright/10 rounded-lg transition-colors"
            aria-label="Notifications"
          >
            <Icon name="notifications" />
          </button>
        </div>
      </div>
    </header>
  );
}
