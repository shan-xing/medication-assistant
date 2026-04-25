"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { AppShell } from "@/components/layout/AppShell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveMedication } from "@/lib/dataStore";

export default function NewMedicationPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [specification, setSpecification] = useState("");
  const [unit, setUnit] = useState("片");
  const [currentStock, setCurrentStock] = useState("");
  const [doseQuantity, setDoseQuantity] = useState("1");
  const [doseUnit, setDoseUnit] = useState("片");
  const [timeOne, setTimeOne] = useState("08:00");
  const [timeTwo, setTimeTwo] = useState("");
  const [instruction, setInstruction] = useState("");
  const [threshold, setThreshold] = useState("7");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim()) return setError("请填写药品名称。");
    if (!unit.trim() || !doseUnit.trim()) return setError("请填写库存单位和剂量单位。");
    if (Number(currentStock) < 0 || currentStock === "") return setError("请填写当前库存。");
    if (Number(doseQuantity) <= 0 || doseQuantity === "") return setError("请填写每次剂量。");

    setSaving(true);
    saveMedication({
      name,
      specification,
      unit,
      currentStock: Number(currentStock),
      doseQuantity: Number(doseQuantity),
      doseUnit,
      scheduledTimes: [timeOne, timeTwo].map((item) => item.trim()).filter(Boolean),
      instruction,
      lowStockThresholdDays: Number(threshold || 7),
      notes,
    });
    setTimeout(() => router.push("/medications"), 300);
  }

  return (
    <AppShell title="添加药品" description="请根据处方或药盒信息填写药品、剂量、时间和库存。">
      {error && (
        <Alert className="mb-5" variant="destructive">
          <AlertTitle>请补充信息</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {saving && (
        <Alert className="mb-5">
          <AlertTitle>保存成功</AlertTitle>
          <AlertDescription>药品已保存，正在返回用药计划页。</AlertDescription>
        </Alert>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label className="text-base">药品名称</Label>
              <Input className="h-12 text-lg" value={name} onChange={(event) => setName(event.target.value)} placeholder="例如 厄贝沙坦片" />
            </div>
            <div className="space-y-2">
              <Label className="text-base">规格</Label>
              <Input className="h-12 text-lg" value={specification} onChange={(event) => setSpecification(event.target.value)} placeholder="例如 150mg/片" />
            </div>
            <div className="space-y-2">
              <Label className="text-base">当前库存</Label>
              <Input type="number" min="0" className="h-12 text-lg" value={currentStock} onChange={(event) => setCurrentStock(event.target.value)} placeholder="例如 30" />
            </div>
            <div className="space-y-2">
              <Label className="text-base">单位</Label>
              <Select value={unit} onValueChange={(value) => value && setUnit(value)}>
                <SelectTrigger className="h-12 text-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="片">片</SelectItem>
                  <SelectItem value="粒">粒</SelectItem>
                  <SelectItem value="袋">袋</SelectItem>
                  <SelectItem value="ml">ml</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-base">每次剂量</Label>
              <Input type="number" min="0" step="0.5" className="h-12 text-lg" value={doseQuantity} onChange={(event) => setDoseQuantity(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-base">剂量单位</Label>
              <Input className="h-12 text-lg" value={doseUnit} onChange={(event) => setDoseUnit(event.target.value)} placeholder="例如 片、粒、ml" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <h2 className="mt-2 text-xl font-semibold">用药安排</h2>
            </div>
            <div className="space-y-2">
              <Label className="text-base">服药时间 1</Label>
              <Input type="time" className="h-12 text-lg" value={timeOne} onChange={(event) => setTimeOne(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-base">服药时间 2</Label>
              <Input type="time" className="h-12 text-lg" value={timeTwo} onChange={(event) => setTimeTwo(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-base">服药说明</Label>
              <Input className="h-12 text-lg" value={instruction} onChange={(event) => setInstruction(event.target.value)} placeholder="例如 早餐后、晚餐后" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <h2 className="mt-2 text-xl font-semibold">库存提醒</h2>
            </div>
            <div className="space-y-2">
              <Label className="text-base">低库存提醒阈值</Label>
              <Input type="number" min="1" className="h-12 text-lg" value={threshold} onChange={(event) => setThreshold(event.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label className="text-base">备注</Label>
              <Textarea className="min-h-28 text-lg" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="可填写包装、购药渠道或其他便于识别的信息" />
            </div>
            <div className="flex gap-3 sm:col-span-2">
              <Button className="h-12 text-base shadow-sm hover:shadow-md" type="submit">保存药品</Button>
              <Button variant="outline" className="h-12 text-base" type="button" onClick={() => router.push("/medications")}>返回</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
