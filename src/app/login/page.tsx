"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BellRing, CalendarClock, ClipboardList, ShieldCheck } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoUser, initializeDemoData, setDemoUser, setGuestMode } from "@/lib/dataStore";
import type { DemoUser } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [contact, setContact] = useState("13800000000");
  const [user, setUser] = useState<DemoUser>();

  useEffect(() => {
    queueMicrotask(() => {
      initializeDemoData();
      setUser(getDemoUser());
    });
  }, []);

  function handleLogin() {
    initializeDemoData();
    setDemoUser({ contact });
    router.push("/dashboard");
  }

  function handleGuest() {
    initializeDemoData();
    setGuestMode();
    router.push("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <section className="rounded-lg border bg-card/90 p-6 shadow-sm lg:p-8">
          <p className="text-base font-medium text-primary">慢病用药小管家</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight">记录每天该吃什么、什么时候吃、药还够几天</h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            把用药计划、药量提醒、处方留存和复诊安排放在一起，帮助慢病患者连续管理。
          </p>
          <div className="mt-6 grid gap-3">
            {[
              [ClipboardList, "服药计划", "记录每天要吃什么、什么时候吃。"],
              [BellRing, "药量提醒", "库存偏低时集中提示，减少临时断药。"],
              [CalendarClock, "复诊续方", "把下次复诊和处方留存在同一处。"],
            ].map(([Icon, title, copy]) => {
              const ValueIcon = Icon as typeof ClipboardList;
              return (
                <div key={title as string} className="flex gap-3 rounded-md bg-secondary p-4">
                  <ValueIcon className="mt-1 h-6 w-6 text-primary" />
                  <div>
                    <p className="text-lg font-semibold">{title as string}</p>
                    <p className="text-base text-muted-foreground">{copy as string}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        <Card className="w-full">
          <CardHeader className="space-y-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <CardTitle className="text-3xl">慢病用药小管家</CardTitle>
            <p className="text-lg leading-8 text-muted-foreground">输入手机号或邮箱进入，也可以先跳过登录体验核心功能。</p>
          </CardHeader>
          <CardContent className="space-y-5">
            {user?.authMode === "loggedIn" && user.contact && (
              <Alert>
                <AlertTitle>已登录账户</AlertTitle>
                <AlertDescription>当前账号：{user.contact}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="contact" className="text-base">手机号或邮箱</Label>
              <Input
                id="contact"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                className="h-12 text-lg"
                placeholder="请输入手机号或邮箱"
              />
            </div>
            <Button className="h-12 w-full text-lg shadow-sm hover:shadow-md" onClick={handleLogin}>
              登录并进入
            </Button>
            <Button variant="outline" className="h-12 w-full text-lg hover:border-primary hover:bg-secondary" onClick={handleGuest}>
              跳过登录，先体验
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
