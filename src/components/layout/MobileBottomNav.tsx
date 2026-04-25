"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, HeartPulse, Home, PackagePlus, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "首页", icon: Home },
  { href: "/medications", label: "用药", icon: ClipboardList },
  { href: "/logs", label: "记录", icon: HeartPulse },
  { href: "/refill", label: "复诊", icon: PackagePlus },
  { href: "/profile", label: "我的", icon: UserRound },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background/95 px-2 pb-4 pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 rounded-md px-2 py-2 text-sm text-muted-foreground",
              active && "bg-primary text-primary-foreground shadow-sm",
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
