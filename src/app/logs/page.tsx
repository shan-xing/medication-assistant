"use client";

import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  calculateCompletionRate,
  getLogsByDate,
  getMedicationLogs,
  getSevenDayTrend,
  initializeDemoData,
} from "@/lib/dataStore";
import type { MedicationLog } from "@/lib/types";

function actionText(action: MedicationLog["action"]) {
  if (action === "completed") return "已服用";
  if (action === "missed") return "漏服";
  if (action === "skipped") return "跳过";
  return "待记录";
}

function actionVariant(action: MedicationLog["action"]) {
  if (action === "completed") return "secondary";
  if (action === "missed") return "default";
  return "outline";
}

export default function LogsPage() {
  const [logs, setLogs] = useState<MedicationLog[]>([]);
  const [date, setDate] = useState("");
  const [mounted, setMounted] = useState(false);
  const [sevenDayRate, setSevenDayRate] = useState(0);
  const [thirtyDayRate, setThirtyDayRate] = useState(0);
  const [chartData, setChartData] = useState<{ date: string; rate: number }[]>([]);

  function refresh(nextDate = date) {
    setLogs(nextDate ? getLogsByDate(nextDate) : getMedicationLogs());
    setSevenDayRate(calculateCompletionRate(7));
    setThirtyDayRate(calculateCompletionRate(30));
    setChartData(getSevenDayTrend());
  }

  useEffect(() => {
    queueMicrotask(() => {
      initializeDemoData();
      setLogs(getMedicationLogs());
      setSevenDayRate(calculateCompletionRate(7));
      setThirtyDayRate(calculateCompletionRate(30));
      setChartData(getSevenDayTrend());
      setMounted(true);
    });
  }, []);

  function handleDateChange(value: string) {
    setDate(value);
    refresh(value);
  }

  return (
    <AppShell title="服药记录" description="回顾近期服药情况，复诊时也方便说明。">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="近 7 天完成率" value={`${sevenDayRate}%`} helper="帮助快速判断最近一周执行情况" />
        <StatCard label="近 30 天完成率" value={`${thirtyDayRate}%`} helper="适合复诊前回顾近期用药记录" />
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-xl">近 7 天完成趋势</CardTitle>
          <p className="text-base text-muted-foreground">根据已服用、漏服和跳过记录计算，仅用于自我回顾。</p>
        </CardHeader>
        <CardContent className="h-72">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="rate" stroke="var(--primary)" fill="var(--secondary)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : null}
        </CardContent>
      </Card>
      <Card className="mt-6">
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-xl">历史记录</CardTitle>
          <Input type="date" className="h-12 max-w-xs text-lg" value={date} onChange={(event) => handleDateChange(event.target.value)} />
        </CardHeader>
        <CardContent className="space-y-3">
          {logs.length ? (
            logs.map((log) => (
              <div key={log.id} className="flex flex-col gap-1 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg font-medium">{log.medicationName}</p>
                  {log.note && <p className="text-base text-muted-foreground">{log.note}</p>}
                </div>
                <p className="flex flex-wrap items-center gap-2 text-base text-muted-foreground">
                  <Badge className="h-6 px-3 text-sm" variant={actionVariant(log.action)}>
                    {actionText(log.action)}
                  </Badge>
                  {new Date(log.actionTime).toLocaleString("zh-CN")}
                </p>
              </div>
            ))
          ) : (
            <p className="rounded-md border p-5 text-lg text-muted-foreground">当天还没有服药记录。</p>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
