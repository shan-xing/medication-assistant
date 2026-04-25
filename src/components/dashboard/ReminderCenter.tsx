import { BellRing } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Reminder } from "@/lib/types";

import { ReminderItem } from "./ReminderItem";

export function ReminderCenter({ reminders }: { reminders: Reminder[] }) {
  const sortedReminders = [...reminders].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <BellRing className="h-5 w-5" />
          用药提醒中心
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {reminders.length ? (
          sortedReminders.map((reminder) => <ReminderItem key={reminder.id} reminder={reminder} />)
        ) : (
          <div className="rounded-md border bg-secondary/40 p-5 text-lg text-muted-foreground">
            目前没有紧急提醒，今日用药安排正常。
          </div>
        )}
      </CardContent>
    </Card>
  );
}
