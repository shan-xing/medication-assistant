import type { ReactNode } from "react";

import { MobileBottomNav } from "./MobileBottomNav";
import { Sidebar } from "./Sidebar";

type AppShellProps = {
  children: ReactNode;
  title?: string;
  description?: string;
};

export function AppShell({ children, title, description }: AppShellProps) {
  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        <Sidebar />
        <main className="min-w-0 flex-1 bg-transparent px-4 pb-32 pt-5 sm:px-6 lg:px-10 lg:pb-12">
          {(title || description) && (
            <header className="mb-6 rounded-lg border bg-card/80 p-5 shadow-sm lg:p-6">
              {title && <h1 className="text-3xl font-semibold tracking-normal sm:text-4xl">{title}</h1>}
              {description && <p className="mt-3 max-w-3xl text-lg leading-8 text-muted-foreground">{description}</p>}
            </header>
          )}
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
