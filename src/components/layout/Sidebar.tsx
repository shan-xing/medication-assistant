"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, FileText, HeartPulse, Home, PackagePlus, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "首页", icon: Home },
  { href: "/medications", label: "用药计划", icon: ClipboardList },
  { href: "/logs", label: "服药记录", icon: HeartPulse },
  { href: "/refill", label: "药量与复诊", icon: PackagePlus },
  { href: "/prescriptions/new", label: "录入处方", icon: FileText },
  { href: "/profile", label: "个人中心", icon: UserRound },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r bg-sidebar/90 px-5 py-6 backdrop-blur lg:block">
      <Link href="/dashboard" className="block rounded-lg border bg-card/70 px-4 py-4 shadow-sm">
        <p className="text-2xl font-semibold text-sidebar-foreground">慢病用药小管家</p>
        <p className="mt-2 text-base leading-7 text-muted-foreground">用药计划与复诊提醒</p>
      </Link>
      <nav className="mt-8 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-4 py-3 text-lg font-medium text-muted-foreground transition hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
                active && "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
