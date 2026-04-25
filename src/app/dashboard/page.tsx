"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, ClipboardPlus, FilePlus2, HeartPulse, PackagePlus, Plus, Upload, WalletCards } from "lucide-react";

import { CompletionRateCard } from "@/components/dashboard/CompletionRateCard";
import { ReminderCenter } from "@/components/dashboard/ReminderCenter";
import { TodayTaskCard } from "@/components/dashboard/TodayTaskCard";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/shared/StatCard";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  calculateCompletionRate,
  calculateRemainingDays,
  generateTodayTasksIfNeeded,
  getDaysToNextVisit,
  getMedications,
  getReminders,
  getTodayTasks,
  initializeDemoData,
  markTaskAsMissedOrSkipped,
  markTaskAsTaken,
} from "@/lib/dataStore";
import type { MedicationTask, Reminder } from "@/lib/types";

export default function DashboardPage() {
  const [tasks, setTasks] = useState<MedicationTask[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [message, setMessage] = useState("");
  const [fastestRemaining, setFastestRemaining] = useState<number | undefined>();
  const [lowStockCount, setLowStockCount] = useState(0);
  const [daysToVisit, setDaysToVisit] = useState<number | undefined>();

  function refresh() {
    initializeDemoData();
    generateTodayTasksIfNeeded();
    const nextTasks = getTodayTasks();
    const activeMedications = getMedications().filter((item) => item.status === "active");
    const remainingDays = activeMedications.map(calculateRemainingDays);

    setTasks(nextTasks);
    setReminders(getReminders());
    setFastestRemaining(remainingDays.length ? Math.min(...remainingDays) : undefined);
    setLowStockCount(activeMedications.filter((item) => calculateRemainingDays(item) <= item.lowStockThresholdDays).length);
    setDaysToVisit(getDaysToNextVisit());
  }

  useEffect(() => {
    queueMicrotask(refresh);
  }, []);

  function handleComplete(taskId: string) {
    markTaskAsTaken(taskId);
    setMessage("已记录本次服药。");
    refresh();
  }

  function handleMissOrSkip(taskId: string, status: "missed" | "skipped", note?: string) {
    markTaskAsMissedOrSkipped(taskId, status, note);
    setMessage(status === "missed" ? "已记录漏服情况。" : "已记录跳过情况。");
    refresh();
  }

  const rate = calculateCompletionRate(tasks);
  const completed = tasks.filter((task) => task.status === "completed").length;
  const pending = tasks.filter((task) => task.status === "pending").length;
  const notCompleted = tasks.filter((task) => task.status === "missed" || task.status === "skipped").length;

  const timeGroups = useMemo(() => {
    const map = new Map<string, number>();
    tasks.forEach((task) => map.set(task.scheduledTime, (map.get(task.scheduledTime) || 0) + 1));
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [tasks]);

  const stockValue = lowStockCount > 0
    ? `${lowStockCount} 种需补充`
    : fastestRemaining !== undefined
      ? `最快 ${fastestRemaining} 天`
      : "暂无需补充";

  const quickActions = [
    { label: "添加药品", href: "/medications/new", icon: Plus },
    { label: "录入处方", href: "/prescriptions/new", icon: Upload },
    { label: "更新药量", href: "/refill", icon: PackagePlus },
    { label: "查看复诊", href: "/refill", icon: CalendarClock },
  ];

  return (
    <AppShell>
      <section className="mb-5 rounded-lg border bg-card/95 p-5 shadow-sm lg:p-7">
        <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr] xl:items-center">
          <div>
            <p className="text-base font-medium text-primary">慢病用药小管家</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal sm:text-4xl">今天的用药和复诊安排，一页看清</h1>
            <p className="mt-3 max-w-3xl text-lg leading-8 text-muted-foreground">
              帮你记录今天该吃什么、什么时候吃、吃了没有、药还够几天，减少漏服和重复购药。
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-md bg-secondary p-4">
              <p className="text-base text-muted-foreground">今日待服药</p>
              <p className="mt-1 text-3xl font-semibold">{pending} 次</p>
            </div>
            <div className="rounded-md bg-secondary p-4">
              <p className="text-base text-muted-foreground">今日完成率</p>
              <p className="mt-1 text-3xl font-semibold">{rate}%</p>
            </div>
            <div className="rounded-md bg-secondary p-4">
              <p className="text-base text-muted-foreground">最快用完</p>
              <p className="mt-1 text-3xl font-semibold">{fastestRemaining ?? "--"} 天</p>
            </div>
          </div>
        </div>
        {message && <p className="mt-4 rounded-md bg-secondary px-4 py-3 text-base">{message}</p>}
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <StatCard label="今天要吃什么药？" value={`${tasks.length} 次`} helper="按已记录计划展示" icon={ClipboardPlus} />
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-base text-muted-foreground">什么时候吃？</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {timeGroups.length ? timeGroups.map(([time, count]) => (
                    <span key={time} className="rounded-md bg-secondary px-3 py-1 text-base font-medium">
                      {time}{count > 1 ? ` · ${count} 种` : ""}
                    </span>
                  )) : <span className="text-lg font-semibold">暂无</span>}
                </div>
              </div>
              <HeartPulse className="h-6 w-6 text-primary" />
            </div>
          </CardContent>
        </Card>
        <StatCard label="吃了没有？" value={`${completed}/${tasks.length}`} helper={`待完成 ${pending} 次，未完成 ${notCompleted} 次`} icon={PackagePlus} />
        <StatCard label="药还够不够？" value={stockValue} helper="可到药量与复诊页补充库存。" icon={FilePlus2} />
      </section>

      <section className="mt-6">
        <div className="mb-4">
          <h2 className="section-title">今日服药任务</h2>
          <p className="section-copy mt-2">按时间查看今天要吃什么、什么时候吃、吃了没有。</p>
        </div>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.72fr)]">
          <div className="space-y-4">
            {tasks.map((task) => (
              <TodayTaskCard key={task.id} task={task} onComplete={handleComplete} onMissOrSkip={handleMissOrSkip} />
            ))}
          </div>
          <aside className="space-y-4 self-start">
            <CompletionRateCard rate={rate} completed={completed} total={tasks.length} pending={pending} notCompleted={notCompleted} />
            <div className="soft-panel p-5">
              <div className="flex items-center gap-3">
                <WalletCards className="h-6 w-6 text-primary" />
                <h3 className="text-xl font-semibold">药量概览</h3>
              </div>
              <p className="mt-3 text-lg">{lowStockCount > 0 ? `${lowStockCount} 种药品需要关注库存。` : "暂无需补充。"}</p>
              <p className="mt-2 text-base text-muted-foreground">最快用完药品预计剩余 {fastestRemaining ?? "--"} 天。</p>
            </div>
            <div className="soft-panel p-5">
              <div className="flex items-center gap-3">
                <CalendarClock className="h-6 w-6 text-primary" />
                <h3 className="text-xl font-semibold">复诊提醒</h3>
              </div>
              <p className="mt-3 text-lg">
                {daysToVisit === undefined ? "暂无临近复诊。" : daysToVisit >= 0 ? `距离下次复诊还有 ${daysToVisit} 天。` : "下次复诊日期已过。"}
              </p>
              <p className="mt-2 text-base text-muted-foreground">复诊续方信息会和处方记录一起留存。</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="mt-6">
        <ReminderCenter reminders={reminders} />
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={buttonVariants({ variant: "outline", className: "h-14 justify-start gap-2 border-primary/30 bg-card text-lg shadow-sm hover:border-primary hover:bg-secondary hover:shadow-md" })}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </section>
    </AppShell>
  );
}
