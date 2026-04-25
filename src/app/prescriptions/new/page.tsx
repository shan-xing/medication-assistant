"use client";

import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { savePrescription } from "@/lib/dataStore";

const disclaimer =
  "本产品仅用于用药计划管理、服药提醒、库存记录、处方留存和复诊提醒，不提供医疗诊断、处方审核或用药建议。任何药物使用、剂量调整、停药或换药决策，均应遵循医生或药师的专业意见。";

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export default function NewPrescriptionPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>();
  const [visitType, setVisitType] = useState<"线上复诊" | "线下就诊">("线上复诊");
  const [conditionName, setConditionName] = useState("高血压");
  const [hospitalName, setHospitalName] = useState("");
  const [platformName, setPlatformName] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [visitDate, setVisitDate] = useState(formatDate(new Date()));
  const [nextVisitDate, setNextVisitDate] = useState(daysFromNow(30));
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  }

  function clearImage() {
    setPreview(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    savePrescription({
      title: `${visitDate || "本次"} 复诊处方`,
      conditionName,
      hospitalName,
      platformName: visitType === "线上复诊" ? platformName : "",
      doctorName,
      visitDate,
      nextVisitDate,
      imagePreviewUrl: preview,
      notes,
    });
    setMessage("处方已保存。请根据处方添加或更新用药计划。");
    setTimeout(() => router.push("/refill"), 700);
  }

  return (
    <AppShell title="录入处方" description="处方图片用于个人留存和后续手动维护用药计划。">
      {message && (
        <Alert className="mb-5">
          <AlertTitle>保存成功</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">处方信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
            <div className="space-y-3 sm:col-span-2">
              <Label className="text-base">处方图片</Label>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
              <div className="rounded-lg border border-dashed bg-secondary/40 p-5">
                {preview ? (
                  <div className="space-y-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview} alt="处方图片预览" className="max-h-80 rounded-md border bg-card object-contain" />
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Button type="button" variant="outline" className="h-11 text-base" onClick={() => fileInputRef.current?.click()}>
                        更换图片
                      </Button>
                      <Button type="button" variant="outline" className="h-11 text-base" onClick={clearImage}>
                        <Trash2 className="h-4 w-4" />
                        删除图片
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="flex w-full flex-col items-center justify-center rounded-md border bg-card px-4 py-10 text-center hover:border-primary hover:bg-secondary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImagePlus className="h-10 w-10 text-primary" />
                    <span className="mt-3 text-lg font-medium">点击选择处方图片</span>
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-base">慢病类型</Label>
              <Input className="h-12 text-lg" value={conditionName} onChange={(event) => setConditionName(event.target.value)} placeholder="示例：高血压" />
            </div>
            <div className="space-y-2">
              <Label className="text-base">复诊方式</Label>
              <Select value={visitType} onValueChange={(value) => value && setVisitType(value as "线上复诊" | "线下就诊")}>
                <SelectTrigger className="h-12 w-full text-lg">{visitType}</SelectTrigger>
                <SelectContent>
                  <SelectItem value="线上复诊">线上复诊</SelectItem>
                  <SelectItem value="线下就诊">线下就诊</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {visitType === "线上复诊" && (
              <div className="space-y-2">
                <Label className="text-base">线上复诊平台</Label>
                <Input className="h-12 text-lg" value={platformName} onChange={(event) => setPlatformName(event.target.value)} placeholder="示例：互联网医院 / 京东健康 / 好大夫在线" />
              </div>
            )}
            <div className="space-y-2">
              <Label className="text-base">{visitType === "线上复诊" ? "医院名称" : "就诊医院"}</Label>
              <Input className="h-12 text-lg" value={hospitalName} onChange={(event) => setHospitalName(event.target.value)} placeholder="示例：哈尔滨医科大学附属医院" />
            </div>
            <div className="space-y-2">
              <Label className="text-base">医生名称</Label>
              <Input className="h-12 text-lg" value={doctorName} onChange={(event) => setDoctorName(event.target.value)} placeholder="示例：张医生" />
            </div>
            <div className="space-y-2">
              <Label className="text-base">本次复诊日期</Label>
              <Input type="date" className="h-12 text-lg" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-base">下次复诊日期</Label>
              <Input type="date" className="h-12 text-lg" value={nextVisitDate} onChange={(event) => setNextVisitDate(event.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label className="text-base">备注</Label>
              <Textarea className="min-h-28 text-lg" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="示例：处方图片为个人留存，后续根据医生或药师说明维护用药计划" />
            </div>
            <div className="flex gap-3 sm:col-span-2">
              <Button className="h-12 text-base shadow-sm hover:shadow-md" type="submit">保存处方记录</Button>
              <Button variant="outline" className="h-12 text-base" type="button" onClick={() => router.push("/refill")}>返回</Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <Alert className="mt-5">
        <AlertTitle>免责声明</AlertTitle>
        <AlertDescription>{disclaimer}</AlertDescription>
      </Alert>
    </AppShell>
  );
}
