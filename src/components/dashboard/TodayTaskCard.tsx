"use client";

import { useState } from "react";
import { CheckCircle2, Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { MedicationTask } from "@/lib/types";

type TodayTaskCardProps = {
  task: MedicationTask;
  onComplete?: (taskId: string) => void;
  onMissOrSkip?: (taskId: string, status: "missed" | "skipped", note?: string) => void;
};

export function TodayTaskCard({ task, onComplete, onMissOrSkip }: TodayTaskCardProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"missed" | "skipped">("missed");
  const [note, setNote] = useState("");
  const completed = task.status === "completed";
  const finished = task.status !== "pending";

  function submitMissOrSkip() {
    onMissOrSkip?.(task.id, status, note);
    setOpen(false);
    setNote("");
  }

  return (
    <Card className={completed ? "overflow-hidden border-secondary bg-card/90" : "overflow-hidden border-primary/30 bg-card shadow-sm"}>
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-4">
          <div className={completed ? "rounded-md bg-secondary p-3 text-secondary-foreground" : "rounded-md bg-primary p-3 text-primary-foreground"}>
            {completed ? <CheckCircle2 className="h-7 w-7" /> : <Clock3 className="h-7 w-7" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-semibold">{task.medicationName}</h3>
              <Badge variant={completed ? "secondary" : task.status === "pending" ? "default" : "outline"}>
                {completed ? "已服用" : task.status === "missed" ? "漏服" : task.status === "skipped" ? "跳过" : "待服用"}
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-base">
              <span className="rounded-md bg-secondary px-3 py-1">时间 {task.scheduledTime}</span>
              <span className="rounded-md bg-secondary px-3 py-1">剂量 {task.doseQuantity}{task.doseUnit}</span>
              <span className="rounded-md bg-secondary px-3 py-1">{task.instruction}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:w-40">
          <Button className="h-12 text-base shadow-sm hover:shadow-md" variant={completed ? "secondary" : "default"} disabled={finished} onClick={() => onComplete?.(task.id)}>
            {completed ? "已完成" : task.status === "pending" ? "已服用" : "已记录"}
          </Button>
          {!finished && (
            <Button className="h-11 text-base hover:border-primary hover:bg-secondary" variant="outline" onClick={() => setOpen(true)}>
              漏服/跳过
            </Button>
          )}
        </div>
      </CardContent>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>记录未完成原因</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Button variant={status === "missed" ? "default" : "outline"} onClick={() => setStatus("missed")}>漏服</Button>
              <Button variant={status === "skipped" ? "default" : "outline"} onClick={() => setStatus("skipped")}>跳过</Button>
            </div>
            <Textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="例如：外出忘记携带、医生临时要求暂停、身体不适等"
              className="min-h-28 text-base"
            />
            <Button className="h-12 w-full text-base" onClick={submitMissOrSkip}>确认记录</Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
