"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardPlus, Plus } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { MedicationCard } from "@/components/medications/MedicationCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import { deactivateMedication, getMedications, initializeDemoData } from "@/lib/dataStore";
import type { Medication } from "@/lib/types";

export default function MedicationsPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [message, setMessage] = useState("");

  function refresh() {
    setMedications(getMedications());
  }

  useEffect(() => {
    queueMicrotask(() => {
      initializeDemoData();
      refresh();
    });
  }, []);

  function handleDeactivate(id: string) {
    deactivateMedication(id);
    setMessage("已停用该药品，未完成的今日任务会同步移除。");
    refresh();
  }

  return (
    <AppShell>
      <header className="mb-6 rounded-lg border bg-card/80 p-5 shadow-sm lg:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-normal sm:text-4xl">用药计划</h1>
            <p className="mt-3 max-w-3xl text-lg leading-8 text-muted-foreground">
              查看当前药品、每日消耗、预计剩余天数和库存状态。
            </p>
          </div>
          <Link href="/medications/new" className={buttonVariants({ className: "h-12 gap-2 text-base shadow-sm hover:shadow-md" })}>
            <Plus className="h-5 w-5" />
            添加药品
          </Link>
        </div>
      </header>
      {message && <p className="mb-5 rounded-md bg-secondary px-4 py-3 text-base">{message}</p>}
      {medications.length ? (
        <div className="space-y-4">
          {medications.map((medication) => (
            <MedicationCard key={medication.id} medication={medication} onDeactivate={handleDeactivate} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ClipboardPlus}
          title="还没有用药计划"
          description="添加药品后，首页会根据记录生成今日任务。"
          actionLabel="添加药品"
          href="/medications/new"
        />
      )}
    </AppShell>
  );
}
