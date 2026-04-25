"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PrescriptionCard } from "@/components/refill/PrescriptionCard";
import { RefillMedicationCard } from "@/components/refill/RefillMedicationCard";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import {
  getDaysToNextVisit,
  getMedications,
  getPrescriptions,
  getRevisitInfo,
  initializeDemoData,
  refillMedication,
  saveRevisitInfo,
} from "@/lib/dataStore";
import type { Medication, Prescription, RevisitInfo } from "@/lib/types";

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function RefillPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [revisitInfo, setRevisitInfo] = useState<RevisitInfo>({ reminderDaysBefore: 7 });
  const [daysToVisit, setDaysToVisit] = useState<number | undefined>();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [nextVisitDate, setNextVisitDate] = useState("");
  const [completedVisitDate, setCompletedVisitDate] = useState(formatDate(new Date()));
  const [reminderDaysBefore, setReminderDaysBefore] = useState("7");
  const [message, setMessage] = useState("");

  function refresh() {
    setMedications(getMedications());
    setPrescriptions(getPrescriptions());
    const info = getRevisitInfo();
    setRevisitInfo(info);
    setNextVisitDate(info.nextVisitDate || "");
    setReminderDaysBefore(String(info.reminderDaysBefore || 7));
    setDaysToVisit(getDaysToNextVisit());
  }

  useEffect(() => {
    queueMicrotask(() => {
      initializeDemoData();
      refresh();
    });
  }, []);

  function handleRefill(medicationId: string) {
    const amount = Number(amounts[medicationId]);
    if (!amount || amount <= 0) {
      setMessage("请先填写有效的补充数量。");
      return;
    }
    refillMedication(medicationId, amount);
    setAmounts((prev) => ({ ...prev, [medicationId]: "" }));
    setMessage("库存已更新。");
    refresh();
  }

  function handleSaveRevisitInfo() {
    if (!nextVisitDate) return;
    saveRevisitInfo(completedVisitDate, nextVisitDate, Number(reminderDaysBefore));
    setMessage("复诊信息已保存。");
    refresh();
  }

  return (
    <AppShell title="药量与复诊" description="药快吃完时，及时安排复诊续方，减少断药和重复购药。">
      {message && <p className="mb-5 rounded-md bg-secondary px-4 py-3 text-base">{message}</p>}

      <section className="space-y-4">
        <div>
          <h2 className="section-title">A. 药量概览</h2>
          <p className="section-copy mt-2">先看每种药还够几天，补充库存后会同步更新剩余天数。</p>
        </div>
        {medications.map((medication) => (
          <RefillMedicationCard
            key={medication.id}
            medication={medication}
            amount={amounts[medication.id] || ""}
            onAmountChange={(value) => setAmounts((prev) => ({ ...prev, [medication.id]: value }))}
            onRefill={() => handleRefill(medication.id)}
          />
        ))}
      </section>

      <section className="mt-7 space-y-4">
        <div>
          <h2 className="section-title">B. 复诊续方</h2>
          <p className="section-copy mt-2">记录最近复诊和下次复诊日期，提前做好续方准备。</p>
        </div>
        <Card>
          <CardContent className="space-y-5 p-5 text-lg">
            <div>
              <h3 className="text-xl font-semibold">复诊续方</h3>
              <p className="mt-2 text-base text-muted-foreground">统一维护最近复诊、下次复诊和提前提醒设置。</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <p className="rounded-md bg-secondary p-3">最近复诊：{revisitInfo.lastVisitDate || "未填写"}</p>
              <p className="rounded-md bg-secondary p-3">下次复诊：{revisitInfo.nextVisitDate || "未填写"}</p>
              <p className="rounded-md bg-secondary p-3">
                距离复诊：{daysToVisit === undefined ? "未设置" : daysToVisit >= 0 ? `${daysToVisit} 天` : "日期已过"}
              </p>
              <p className="rounded-md bg-secondary p-3">提前 {revisitInfo.reminderDaysBefore} 天提醒</p>
            </div>
            <p className="rounded-md border px-3 py-2 text-base text-muted-foreground">
              {daysToVisit !== undefined && daysToVisit <= revisitInfo.reminderDaysBefore
                ? "已进入提前准备范围，可确认复诊时间和处方留存。"
                : "当前复诊时间尚未临近。"}
            </p>
            <div className="rounded-lg border bg-card/70 p-4">
              <h4 className="text-lg font-semibold">复诊设置</h4>
              <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
                <div className="flex flex-col gap-2">
                  <Label className="text-base">本次复诊日期</Label>
                  <Input
                    type="date"
                    className="box-border h-12 min-h-12 rounded-lg border border-input bg-card px-3 py-2 text-lg leading-normal"
                    value={completedVisitDate}
                    onChange={(event) => setCompletedVisitDate(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="text-base">下次复诊日期</Label>
                  <Input
                    type="date"
                    className="box-border h-12 min-h-12 rounded-lg border border-input bg-card px-3 py-2 text-lg leading-normal"
                    value={nextVisitDate}
                    onChange={(event) => setNextVisitDate(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="text-base">提前几天提醒</Label>
                  <Select value={reminderDaysBefore} onValueChange={(value) => value && setReminderDaysBefore(value)}>
                    <SelectTrigger className="box-border h-12 min-h-12 w-full rounded-lg border border-input bg-card px-3 py-2 text-lg leading-normal">
                      {reminderDaysBefore} 天
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 天</SelectItem>
                      <SelectItem value="7">7 天</SelectItem>
                      <SelectItem value="14">14 天</SelectItem>
                      <SelectItem value="30">30 天</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <button className={buttonVariants({ className: "h-12 w-full text-base lg:w-36" })} onClick={handleSaveRevisitInfo}>
                  保存复诊信息
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mt-7 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="section-title">C. 处方记录</h2>
            <p className="section-copy mt-2">留存处方图片、医院、医生和复诊日期，便于后续手动维护用药计划。</p>
          </div>
          <Link href="/prescriptions/new" className={buttonVariants({ className: "h-12 gap-2 text-base" })}>
            <Plus className="h-5 w-5" />
            录入新处方
          </Link>
        </div>
        <div className="space-y-3">
          {prescriptions.length ? (
            prescriptions.map((prescription) => <PrescriptionCard key={prescription.id} prescription={prescription} />)
          ) : (
            <p className="rounded-md border bg-card p-5 text-lg text-muted-foreground">还没有处方记录。</p>
          )}
        </div>
      </section>
    </AppShell>
  );
}
