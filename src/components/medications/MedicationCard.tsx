import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { calculateDailyConsumption, calculateRemainingDays } from "@/lib/dataStore";
import type { Medication } from "@/lib/types";

type MedicationCardProps = {
  medication: Medication;
  onDeactivate?: (id: string) => void;
};

export function MedicationCard({ medication, onDeactivate }: MedicationCardProps) {
  const remainingDays = calculateRemainingDays(medication);
  const dailyConsumption = calculateDailyConsumption(medication);
  const lowStock = medication.status === "active" && remainingDays <= medication.lowStockThresholdDays;
  const stopped = medication.status === "stopped";

  return (
    <Card className={stopped ? "opacity-70" : lowStock ? "border-primary/30 bg-card shadow-sm" : "bg-card/95"}>
      <CardContent className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-semibold">{medication.name}</h3>
              <Badge
                className={lowStock ? "h-6 border border-rose-200 bg-rose-50 px-3 text-sm text-rose-700" : "h-6 px-3 text-sm"}
                variant={stopped ? "outline" : "secondary"}
              >
                {stopped ? "已停用" : lowStock ? "库存偏低" : "使用中"}
              </Badge>
            </div>
            <p className="mt-2 text-lg text-muted-foreground">{medication.specification}</p>
            {lowStock && (
              <p className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-base text-rose-700">
                预计剩余 {remainingDays} 天，请在复诊或购药后及时更新库存。
              </p>
            )}
          </div>
          <div className="text-left sm:text-right">
            <p className="text-2xl font-semibold">
              {medication.currentStock}
              {medication.unit}
            </p>
            <p className="text-base text-muted-foreground">预计剩余 {remainingDays} 天</p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 text-base text-muted-foreground sm:grid-cols-4">
          <p>每日次数：{medication.scheduledTimes.length} 次</p>
          <p>每日消耗：{dailyConsumption}{medication.unit}</p>
          <p>时间：{medication.scheduledTimes.join("、")}</p>
          <p>说明：{medication.instruction}</p>
        </div>
        {!stopped && onDeactivate && (
          <div className="mt-5">
            <Button variant="outline" className="h-11 text-base text-muted-foreground" onClick={() => onDeactivate(medication.id)}>
              停用该药品
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
