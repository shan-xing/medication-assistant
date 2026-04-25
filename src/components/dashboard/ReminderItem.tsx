import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { Reminder } from "@/lib/types";

const priorityText = {
  high: "重要",
  medium: "提醒",
  low: "关注",
};

export function ReminderItem({ reminder }: { reminder: Reminder }) {
  return (
    <div className={reminder.priority === "high" ? "flex flex-col gap-4 rounded-md border border-primary/30 bg-secondary/40 p-4 sm:flex-row sm:items-center sm:justify-between" : "flex flex-col gap-4 rounded-md border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"}>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold">{reminder.title}</h3>
          <Badge className="h-6 px-3 text-sm" variant={reminder.priority === "high" ? "default" : "secondary"}>
            {priorityText[reminder.priority]}
          </Badge>
        </div>
        <p className="mt-2 text-base leading-7 text-muted-foreground">{reminder.description}</p>
      </div>
      <Link
        href={reminder.actionHref}
        className={buttonVariants({
          variant: reminder.priority === "high" ? "default" : "outline",
          className: "h-11 shrink-0 text-base shadow-sm hover:shadow-md",
        })}
      >
        {reminder.actionLabel}
      </Link>
    </div>
  );
}
