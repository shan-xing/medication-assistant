import type { DemoState, MedicationLog } from "./types";

const today = new Date();
const todayText = today.toISOString().slice(0, 10);

function daysAgo(days: number) {
  const date = new Date(today);
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function at(date: string, time: string) {
  return `${date}T${time}:00`;
}

const historyLogs: MedicationLog[] = [
  { id: "log-h1", medicationId: "med-1", medicationName: "厄贝沙坦片", action: "completed", actionTime: at(daysAgo(1), "08:08") },
  { id: "log-h2", medicationId: "med-2", medicationName: "二甲双胍片", action: "completed", actionTime: at(daysAgo(1), "18:35") },
  { id: "log-h3", medicationId: "med-3", medicationName: "阿托伐他汀钙片", action: "completed", actionTime: at(daysAgo(1), "21:05") },
  { id: "log-h4", medicationId: "med-1", medicationName: "厄贝沙坦片", action: "completed", actionTime: at(daysAgo(2), "08:10") },
  { id: "log-h5", medicationId: "med-2", medicationName: "二甲双胍片", action: "missed", actionTime: at(daysAgo(2), "18:30"), note: "晚餐外出，未及时记录" },
  { id: "log-h6", medicationId: "med-3", medicationName: "阿托伐他汀钙片", action: "completed", actionTime: at(daysAgo(3), "21:02") },
  { id: "log-h7", medicationId: "med-1", medicationName: "厄贝沙坦片", action: "completed", actionTime: at(daysAgo(4), "08:06") },
  { id: "log-h8", medicationId: "med-2", medicationName: "二甲双胍片", action: "skipped", actionTime: at(daysAgo(5), "18:30"), note: "按当日实际情况记录为跳过" },
  { id: "log-h9", medicationId: "med-3", medicationName: "阿托伐他汀钙片", action: "completed", actionTime: at(daysAgo(6), "21:08") },
];

export const mockData: DemoState = {
  user: {
    id: "demo-user",
    name: "张阿姨",
    contact: "13800000000",
    authMode: "loggedIn",
    phone: "13800000000",
    birthDate: "1962-05-12",
    gender: "女",
    onboardingCompleted: true,
    onboardingSkipped: false,
    familyContactName: "张女士",
    familyContactPhone: "13900000000",
    familyContactRelation: "子女",
  },
  conditions: [
    { id: "condition-1", name: "高血压", diagnosedDate: "2018-06-01" },
    { id: "condition-2", name: "2 型糖尿病", diagnosedDate: "2020-09-15" },
    { id: "condition-3", name: "血脂管理", diagnosedDate: "2022-03-10" },
  ],
  medications: [
    {
      id: "med-1",
      name: "厄贝沙坦片",
      specification: "150mg/片",
      unit: "片",
      currentStock: 26,
      doseQuantity: 1,
      doseUnit: "片",
      scheduledTimes: ["08:00"],
      instruction: "早餐后",
      lowStockThresholdDays: 7,
      status: "active",
    },
    {
      id: "med-2",
      name: "二甲双胍片",
      specification: "0.5g/片",
      unit: "片",
      currentStock: 9,
      doseQuantity: 1,
      doseUnit: "片",
      scheduledTimes: ["08:00", "18:30"],
      instruction: "随餐或餐后",
      lowStockThresholdDays: 7,
      status: "active",
      notes: "请按医生或药师给出的处方信息填写和更新。",
    },
    {
      id: "med-3",
      name: "阿托伐他汀钙片",
      specification: "20mg/片",
      unit: "片",
      currentStock: 18,
      doseQuantity: 1,
      doseUnit: "片",
      scheduledTimes: ["21:00"],
      instruction: "睡前",
      lowStockThresholdDays: 7,
      status: "active",
    },
  ],
  tasks: [
    {
      id: `task-med-1-${todayText}-08-00`,
      medicationId: "med-1",
      medicationName: "厄贝沙坦片",
      scheduledTime: "08:00",
      scheduledDate: todayText,
      doseQuantity: 1,
      doseUnit: "片",
      instruction: "早餐后",
      status: "completed",
      completedAt: at(todayText, "08:12"),
    },
    {
      id: `task-med-2-${todayText}-08-00`,
      medicationId: "med-2",
      medicationName: "二甲双胍片",
      scheduledTime: "08:00",
      scheduledDate: todayText,
      doseQuantity: 1,
      doseUnit: "片",
      instruction: "随餐或餐后",
      status: "completed",
      completedAt: at(todayText, "08:16"),
    },
    {
      id: `task-med-2-${todayText}-18-30`,
      medicationId: "med-2",
      medicationName: "二甲双胍片",
      scheduledTime: "18:30",
      scheduledDate: todayText,
      doseQuantity: 1,
      doseUnit: "片",
      instruction: "随餐或餐后",
      status: "pending",
    },
    {
      id: `task-med-3-${todayText}-21-00`,
      medicationId: "med-3",
      medicationName: "阿托伐他汀钙片",
      scheduledTime: "21:00",
      scheduledDate: todayText,
      doseQuantity: 1,
      doseUnit: "片",
      instruction: "睡前",
      status: "pending",
    },
  ],
  logs: [
    { id: "log-t1", taskId: `task-med-1-${todayText}-08-00`, medicationId: "med-1", medicationName: "厄贝沙坦片", action: "completed", actionTime: at(todayText, "08:12") },
    { id: "log-t2", taskId: `task-med-2-${todayText}-08-00`, medicationId: "med-2", medicationName: "二甲双胍片", action: "completed", actionTime: at(todayText, "08:16") },
    ...historyLogs,
  ],
  prescriptions: [
    {
      id: "rx-1",
      title: "4 月线上复诊处方",
      conditionName: "高血压、2 型糖尿病",
      hospitalName: "示例互联网医院",
      platformName: "线上复诊平台",
      doctorName: "王医生",
      visitDate: "2026-04-10",
      nextVisitDate: "2026-04-27",
      notes: "处方图片为演示占位，实际使用时请以医生或药师说明为准。",
    },
  ],
  refillRecords: [
    {
      id: "refill-1",
      medicationId: "med-2",
      medicationName: "二甲双胍片",
      changeType: "refill",
      changeAmount: 30,
      beforeStock: 4,
      afterStock: 34,
      createdAt: "2026-04-08T10:20:00",
      note: "复诊后补充库存",
    },
  ],
  revisitInfo: {
    lastVisitDate: "2026-04-10",
    nextVisitDate: "2026-04-27",
    reminderDaysBefore: 7,
  },
  notificationSettings: {
    enableBrowserNotification: true,
    enableEmailNotification: false,
    enableSmsNotification: false,
    quietStartTime: "22:00",
    quietEndTime: "07:00",
  },
};
