import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type CompletionRateCardProps = {
  rate: number;
  completed: number;
  total: number;
  pending?: number;
  notCompleted?: number;
};

export function CompletionRateCard({ rate, completed, total, pending = 0, notCompleted = 0 }: CompletionRateCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xl">今日完成率</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-3xl font-semibold">{rate}%</p>
        <Progress value={rate} className="mt-3 h-3" />
        <p className="mt-3 text-base text-muted-foreground">
          已完成 {completed} 次，共 {total} 次
        </p>
        <div className="mt-4 grid gap-2 text-base">
          <div className="flex justify-between rounded-md bg-secondary px-3 py-2">
            <span>待完成</span>
            <strong>{pending} 次</strong>
          </div>
          <div className="flex justify-between rounded-md bg-secondary px-3 py-2">
            <span>漏服/跳过</span>
            <strong>{notCompleted} 次</strong>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
