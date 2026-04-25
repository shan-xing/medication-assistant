"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeOnboarding, saveMedication, skipOnboarding } from "@/lib/dataStore";

const steps = ["基础信息", "慢病类型", "添加第一个药品"];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("张阿姨");
  const [birthDate, setBirthDate] = useState("1962-05-12");
  const [condition, setCondition] = useState("高血压");
  const [medicationName, setMedicationName] = useState("");
  const [medicationTime, setMedicationTime] = useState("08:00");

  function finish() {
    if (medicationName.trim()) {
      saveMedication({
        name: medicationName,
        specification: "请稍后补充规格",
        unit: "片",
        currentStock: 14,
        doseQuantity: 1,
        doseUnit: "片",
        scheduledTimes: [medicationTime],
        instruction: "请按医生或药师给出的处方信息填写",
        lowStockThresholdDays: 7,
      });
    }
    completeOnboarding({ name, birthDate });
    router.push("/dashboard");
  }

  function skip() {
    skipOnboarding();
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-base text-muted-foreground">新用户引导</p>
        <h1 className="mt-2 text-3xl font-semibold">三步建立基础记录，不强制填写</h1>
        <p className="mt-3 text-lg leading-8 text-muted-foreground">所有信息都可以稍后补充，先进入首页也能体验完整流程。</p>
        <div className="mt-6 grid grid-cols-3 gap-2">
          {steps.map((item, index) => (
            <div key={item} className={`rounded-md px-3 py-3 text-center text-base ${index === step ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              <span className="block text-sm">第 {index + 1} 步</span>
              <span className="mt-1 block">{item}</span>
            </div>
          ))}
        </div>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-2xl">{steps[step]}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {step === 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-base">姓名</Label>
                  <Input className="h-12 text-lg" value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-base">出生日期</Label>
                  <Input type="date" className="h-12 text-lg" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} />
                </div>
              </div>
            )}
            {step === 1 && (
              <div className="grid gap-3 sm:grid-cols-3">
                {["高血压", "糖尿病", "血脂管理"].map((item) => (
                  <Button key={item} variant={condition === item ? "default" : "outline"} className="h-12 text-base" onClick={() => setCondition(item)}>
                    {item}
                  </Button>
                ))}
              </div>
            )}
            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-base">药品名称</Label>
                  <Input className="h-12 text-lg" value={medicationName} onChange={(event) => setMedicationName(event.target.value)} placeholder="可跳过，稍后添加" />
                </div>
                <div className="space-y-2">
                  <Label className="text-base">服药时间</Label>
                  <Input type="time" className="h-12 text-lg" value={medicationTime} onChange={(event) => setMedicationTime(event.target.value)} />
                </div>
              </div>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button className="h-12 text-base" onClick={() => (step < 2 ? setStep(step + 1) : finish())}>
                {step < 2 ? "下一步" : "完成并进入首页"}
              </Button>
              <Button variant="outline" className="h-12 text-base" onClick={skip}>
                跳过 / 稍后完善
              </Button>
              <p className="text-base text-muted-foreground">跳过后也可以在个人中心和用药计划中补充。</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
