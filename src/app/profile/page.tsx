"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import {
  getChronicConditions,
  getDemoUser,
  getNotificationSettings,
  initializeDemoData,
  resetDemoData,
  setDemoUser,
  updateFamilyContact,
  updateNotificationSettings,
  updateProfile,
} from "@/lib/dataStore";
import type { ChronicCondition, DemoUser, NotificationSettings } from "@/lib/types";

const disclaimer =
  "本产品仅用于用药计划管理、服药提醒、库存记录、处方留存和复诊提醒，不提供医疗诊断、处方审核或用药建议。任何药物使用、剂量调整、停药或换药决策，均应遵循医生或药师的专业意见。";

const relationOptions = ["配偶", "子女", "父母", "亲友", "其他"];

type FamilyRelationInputProps = {
  value: string;
  onChange: (value: string) => void;
};

function FamilyRelationInput({ value, onChange }: FamilyRelationInputProps) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <div className="flex h-12 overflow-hidden rounded-lg border border-input bg-card shadow-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
        <input
          className="min-w-0 flex-1 bg-transparent px-3 text-lg outline-none placeholder:text-muted-foreground"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="与患者关系"
        />
        <button
          type="button"
          className="flex h-full w-12 cursor-pointer items-center justify-center border-l text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="选择与患者关系"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.25rem)] z-30 rounded-lg border bg-popover p-1 shadow-md">
          {relationOptions.map((item) => (
            <button
              key={item}
              type="button"
              className="flex w-full cursor-pointer rounded-md px-3 py-2.5 text-left text-base transition-colors hover:bg-secondary"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange(item);
                setOpen(false);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<DemoUser>();
  const [settings, setSettings] = useState<NotificationSettings>();
  const [conditions, setConditions] = useState<ChronicCondition[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [accountContact, setAccountContact] = useState("");
  const [profileMessage, setProfileMessage] = useState("");

  function refresh() {
    setUser(getDemoUser());
    setSettings(getNotificationSettings());
    setConditions(getChronicConditions());
  }

  useEffect(() => {
    queueMicrotask(() => {
      initializeDemoData();
      refresh();
    });
  }, []);

  function loginFromProfile() {
    setDemoUser({ contact: accountContact || user?.contact || "13800000000" });
    setProfileMessage("已登录。");
    refresh();
  }

  function saveNotificationSettings() {
    if (!settings) return;
    updateNotificationSettings(settings);
    setProfileMessage("提醒偏好已保存。");
  }

  function saveFamily() {
    updateFamilyContact({
      familyContactName: user?.familyContactName || "",
      familyContactPhone: user?.familyContactPhone || "",
      familyContactRelation: user?.familyContactRelation || "",
    });
    setProfileMessage("家属协助信息已保存。");
  }

  return (
    <AppShell>
      <header className="mb-6 rounded-lg border bg-card/80 p-5 shadow-sm lg:p-6">
        <div className="grid gap-5 lg:grid-cols-[1fr_0.95fr] lg:items-start">
          <div>
            <h1 className="text-3xl font-semibold tracking-normal sm:text-4xl">个人中心</h1>
            <p className="mt-3 max-w-3xl text-lg leading-8 text-muted-foreground">管理基础资料、提醒偏好和家属协助信息。</p>
          </div>
          <section className="rounded-lg border bg-secondary/35 p-4 lg:justify-self-end lg:w-full lg:max-w-xl">
            <h2 className="text-xl font-semibold">账户入口</h2>
            {user?.authMode === "loggedIn" ? (
              <p className="mt-3 text-lg">当前账号：{user.contact}</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                <Input className="h-12 text-lg" value={accountContact} onChange={(event) => setAccountContact(event.target.value)} placeholder="请输入手机号或邮箱" />
                <Button className="h-12 text-base" onClick={loginFromProfile}>登录/注册</Button>
              </div>
            )}
            <p className="mt-3 text-base text-muted-foreground">用于区分个人记录，当前保存在本机浏览器中。</p>
          </section>
        </div>
      </header>

      {profileMessage && <p className="mb-5 rounded-md bg-secondary px-4 py-3 text-base">{profileMessage}</p>}
      {user?.authMode === "guest" && (
        <Alert className="mb-6">
          <AlertTitle>当前为未登录使用</AlertTitle>
          <AlertDescription>登录后可保留历史记录并继续管理。</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-2xl">基本资料与账户</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-base">姓名</Label>
              <Input className="h-12 text-lg" value={user?.name || ""} onChange={(event) => setUser((prev) => prev ? { ...prev, name: event.target.value } : prev)} />
            </div>
            <div className="space-y-2">
              <Label className="text-base">手机号/邮箱</Label>
              <Input className="h-12 text-lg" value={user?.contact || ""} onChange={(event) => setUser((prev) => prev ? { ...prev, contact: event.target.value } : prev)} />
            </div>
            <div className="space-y-2">
              <Label className="text-base">出生日期</Label>
              <Input type="date" className="h-12 text-lg" value={user?.birthDate || "1962-05-12"} onChange={(event) => setUser((prev) => prev ? { ...prev, birthDate: event.target.value } : prev)} />
            </div>
            <div className="space-y-2">
              <Label className="text-base">性别</Label>
              <Input className="h-12 text-lg" value={user?.gender || ""} onChange={(event) => setUser((prev) => prev ? { ...prev, gender: event.target.value } : prev)} />
            </div>
            <div className="sm:col-span-2">
              <Button className="h-12 text-base" onClick={() => { if (user) updateProfile(user); setProfileMessage("基本资料已保存。"); }}>
                保存资料
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">慢病类型</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-base text-muted-foreground">已记录的慢病类型，用于关联复诊和处方记录。</p>
            {conditions.length ? (
              <>
                <div className="flex flex-wrap gap-3">
                  {conditions.map((condition) => (
                    <Badge key={condition.id} variant="secondary" className="h-9 rounded-full bg-secondary px-4 text-base text-secondary-foreground">
                      {condition.name}
                    </Badge>
                  ))}
                </div>
                <div className="rounded-lg border bg-secondary/35 px-4 py-3 text-base text-muted-foreground">
                  已记录 {conditions.length} 类慢病，可在录入处方时补充新的慢病类型。
                </div>
              </>
            ) : (
              <p className="rounded-lg border bg-secondary/40 p-4 text-base text-muted-foreground">暂无慢病类型，可在录入处方时补充。</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-2xl">提醒偏好</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-base">APP 通知提醒</Label>
              <Select value={settings?.enableBrowserNotification ? "on" : "off"} onValueChange={(value) => setSettings((prev) => prev ? { ...prev, enableBrowserNotification: value === "on" } : prev)}>
                <SelectTrigger className="h-12 text-lg">{settings?.enableBrowserNotification ? "开启" : "关闭"}</SelectTrigger>
                <SelectContent><SelectItem value="on">开启</SelectItem><SelectItem value="off">关闭</SelectItem></SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">后续可接入服务</p>
            </div>
            <div className="space-y-2">
              <Label className="text-base">短信提醒</Label>
              <Select value={settings?.enableSmsNotification ? "on" : "off"} onValueChange={(value) => setSettings((prev) => prev ? { ...prev, enableSmsNotification: value === "on" } : prev)}>
                <SelectTrigger className="h-12 text-lg">{settings?.enableSmsNotification ? "开启" : "关闭"}</SelectTrigger>
                <SelectContent><SelectItem value="on">开启</SelectItem><SelectItem value="off">关闭</SelectItem></SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">后续可接入服务</p>
            </div>
            <div className="space-y-2">
              <Label className="text-base">安静时段开始</Label>
              <Input type="time" className="h-12 cursor-pointer text-lg hover:border-primary/60 hover:bg-secondary/30 focus-visible:border-primary focus-visible:ring-primary/25" value={settings?.quietStartTime || ""} onChange={(event) => setSettings((prev) => prev ? { ...prev, quietStartTime: event.target.value } : prev)} />
            </div>
            <div className="space-y-2">
              <Label className="text-base">安静时段结束</Label>
              <Input type="time" className="h-12 cursor-pointer text-lg hover:border-primary/60 hover:bg-secondary/30 focus-visible:border-primary focus-visible:ring-primary/25" value={settings?.quietEndTime || ""} onChange={(event) => setSettings((prev) => prev ? { ...prev, quietEndTime: event.target.value } : prev)} />
            </div>
            <div className="sm:col-span-2">
              <Button className="h-12 text-base" onClick={saveNotificationSettings}>保存提醒偏好</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-2xl">家属协助</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Input className="h-12 text-lg" value={user?.familyContactName || ""} onChange={(event) => setUser((prev) => prev ? { ...prev, familyContactName: event.target.value } : prev)} placeholder="家属姓名" />
            <Input className="h-12 text-lg" value={user?.familyContactPhone || ""} onChange={(event) => setUser((prev) => prev ? { ...prev, familyContactPhone: event.target.value } : prev)} placeholder="家属手机号" />
            <div className="sm:col-span-2">
              <FamilyRelationInput
                value={user?.familyContactRelation || ""}
                onChange={(value) => setUser((prev) => prev ? { ...prev, familyContactRelation: value } : prev)}
              />
            </div>
            <p className="text-base leading-7 text-muted-foreground sm:col-span-2">后续可用于家属提醒和协助管理。</p>
            <div className="sm:col-span-2">
              <Button className="h-12 text-base" onClick={saveFamily}>保存家属信息</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Alert className="mt-6">
        <AlertTitle>隐私说明与免责声明</AlertTitle>
        <AlertDescription>{disclaimer}</AlertDescription>
      </Alert>

      <Card className="mt-6">
        <CardHeader><CardTitle className="text-2xl">数据重置</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg text-muted-foreground">重置后会恢复初始记录，便于重新体验完整流程。</p>
          {confirmReset ? (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                className="h-12 text-base"
                onClick={() => {
                  resetDemoData();
                  router.push("/dashboard");
                }}
              >
                确认重置数据
              </Button>
              <Button variant="outline" className="h-12 text-base" onClick={() => setConfirmReset(false)}>取消</Button>
            </div>
          ) : (
            <Button variant="outline" className="h-12 text-base" onClick={() => setConfirmReset(true)}>重置数据</Button>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
