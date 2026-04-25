import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  href?: string;
};

export function EmptyState({ icon: Icon, title, description, actionLabel, href }: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center px-6 py-10 text-center">
        {Icon && (
          <div className="mb-4 rounded-md bg-secondary p-4 text-secondary-foreground">
            <Icon className="h-8 w-8" />
          </div>
        )}
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="mt-3 max-w-xl text-lg leading-8 text-muted-foreground">{description}</p>
        {actionLabel && href && (
          <Link href={href} className={buttonVariants({ className: "mt-6 h-12 px-6 text-base" })}>
            {actionLabel}
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
