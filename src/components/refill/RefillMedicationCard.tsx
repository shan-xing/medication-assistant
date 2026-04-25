import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { calculateDailyConsumption, calculateRemainingDays } from "@/lib/dataStore";
import type { Medication } from "@/lib/types";

type RefillMedicationCardProps = {
  medication: Medication;
  amount: string;
  onAmountChange: (value: string) => void;
  onRefill: () => void;
};

export function RefillMedicationCard({ medication, amount, onAmountChange, onRefill }: RefillMedicationCardProps) {
  const remainingDays = calculateRemainingDays(medication);
  const daily = calculateDailyConsumption(medication);
  const lowStock = medication.status === "active" && remainingDays <= medication.lowStockThresholdDays;

  return (
    <Card className={lowStock ? "border-rose-200 shadow-sm" : undefined}>
      <CardContent className="grid gap-4 p-5 lg:grid-cols-[1.2fr_1fr_1.1fr] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold">{medication.name}</h3>
            <Badge
              className={lowStock ? "h-6 border border-rose-200 bg-rose-50 px-3 text-sm text-rose-700" : "h-6 px-3 text-sm"}
              variant="secondary"
            >
              {lowStock ? "低库存" : "库存正常"}
            </Badge>
          </div>
          <p className="mt-2 text-base text-muted-foreground">{medication.specification}</p>
        </div>
        <div className="text-lg">
          <p>当前库存：{medication.currentStock}{medication.unit}</p>
          <p className="text-muted-foreground">每日消耗：{daily}{medication.unit}</p>
          <p className="font-semibold text-primary">预计剩余 {remainingDays} 天</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="h-12 w-full rounded-lg border border-input bg-card px-3 text-lg shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            type="number"
            min="1"
            placeholder="补充数量"
            value={amount}
            onChange={(event) => onAmountChange(event.target.value)}
          />
          <Button className="h-12 text-base" onClick={onRefill}>补充库存</Button>
        </div>
      </CardContent>
    </Card>
  );
}
