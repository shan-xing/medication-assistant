import { mockData } from "./mockData";
import type {
  DemoState,
  DemoUser,
  Medication,
  MedicationLog,
  MedicationTask,
  NotificationSettings,
  Prescription,
  RefillRecord,
  Reminder,
  TaskStatus,
} from "./types";

const STORAGE_KEY = "chronic-med-manager-demo-state-v2";

function cloneState(state: DemoState): DemoState {
  return JSON.parse(JSON.stringify(state)) as DemoState;
}

function isBrowser() {
  return typeof window !== "undefined";
}

function todayText() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeTime(time: string) {
  return time.trim().replace("：", ":");
}

function taskIdFor(medicationId: string, date: string, time: string) {
  return `task-${medicationId}-${date}-${time.replace(":", "-")}`;
}

function daysBetween(date?: string) {
  if (!date) return undefined;
  const start = new Date(todayText());
  const end = new Date(date);
  return Math.ceil((end.getTime() - start.getTime()) / 86400000);
}

function ensureShape(state: DemoState): DemoState {
  return {
    ...cloneState(mockData),
    ...state,
    user: { ...cloneState(mockData).user, ...state.user },
    conditions: state.conditions || [],
    medications: state.medications || [],
    tasks: state.tasks || [],
    logs: state.logs || [],
    prescriptions: state.prescriptions || [],
    refillRecords: state.refillRecords || [],
    revisitInfo: state.revisitInfo || cloneState(mockData).revisitInfo,
    notificationSettings: state.notificationSettings || cloneState(mockData).notificationSettings,
  };
}

export function initializeDemoData(): DemoState {
  if (!isBrowser()) return cloneState(mockData);
  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing) {
    const parsed = ensureShape(JSON.parse(existing) as DemoState);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    return parsed;
  }
  const initial = cloneState(mockData);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function getState(): DemoState {
  return initializeDemoData();
}

function setState(state: DemoState) {
  if (isBrowser()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export function getDemoUser() {
  return getState().user;
}

export function resetDemoData() {
  if (!isBrowser()) return cloneState(mockData);
  const initial = cloneState(mockData);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

export function setDemoUser(user: Partial<DemoUser>) {
  const state = getState();
  const contact = user.contact || state.user.contact;
  state.user = {
    ...state.user,
    ...user,
    contact,
    authMode: user.authMode || "loggedIn",
    phone: contact.includes("@") ? state.user.phone : contact,
    email: contact.includes("@") ? contact : state.user.email,
  };
  setState(state);
  return state.user;
}

export function setGuestMode() {
  const state = getState();
  state.user = { ...state.user, authMode: "guest" };
  setState(state);
}

export function completeOnboarding(user?: Partial<DemoUser>) {
  const state = getState();
  state.user = { ...state.user, ...user, onboardingCompleted: true, onboardingSkipped: false };
  setState(state);
}

export function skipOnboarding() {
  const state = getState();
  state.user = { ...state.user, onboardingCompleted: false, onboardingSkipped: true };
  setState(state);
}

export function addChronicCondition(name: string) {
  const conditionName = name.trim();
  if (!conditionName) return;
  const state = getState();
  const exists = state.conditions.some((item) => item.name === conditionName);
  if (!exists) {
    state.conditions.push({ id: `condition-${Date.now()}`, name: conditionName });
    setState(state);
  }
}

export function getChronicConditions() {
  return getState().conditions;
}

export function getMedications() {
  return getState().medications;
}

export function saveMedication(medication: Partial<Medication>) {
  const state = getState();
  const nextMedication: Medication = {
    id: medication.id || `med-${Date.now()}`,
    name: medication.name?.trim() || "未命名药品",
    specification: medication.specification?.trim() || "未填写规格",
    unit: medication.unit?.trim() || "片",
    currentStock: Number(medication.currentStock ?? 0),
    doseQuantity: Number(medication.doseQuantity ?? 1),
    doseUnit: medication.doseUnit?.trim() || medication.unit?.trim() || "片",
    scheduledTimes: (medication.scheduledTimes || ["08:00"]).map(normalizeTime).filter(Boolean),
    instruction: medication.instruction?.trim() || "请按医生或药师给出的处方信息填写",
    lowStockThresholdDays: Number(medication.lowStockThresholdDays ?? 7),
    status: medication.status || "active",
    notes: medication.notes?.trim(),
  };

  const index = state.medications.findIndex((item) => item.id === nextMedication.id);
  if (index >= 0) {
    state.medications[index] = { ...state.medications[index], ...nextMedication };
  } else {
    state.medications.push(nextMedication);
  }

  setState(state);
  generateTodayTasksIfNeeded();
  return nextMedication;
}

export function updateMedication(id: string, patch: Partial<Medication>) {
  const state = getState();
  state.medications = state.medications.map((item) => (item.id === id ? { ...item, ...patch } : item));
  setState(state);
}

export function deactivateMedication(id: string) {
  updateMedication(id, { status: "stopped" });
  const state = getState();
  const today = todayText();
  state.tasks = state.tasks.filter((task) => !(task.medicationId === id && task.scheduledDate === today && task.status === "pending"));
  setState(state);
}

export function calculateDailyConsumption(medication: Medication) {
  return medication.doseQuantity * Math.max(1, medication.scheduledTimes.length);
}

export function calculateRemainingDays(medication: Medication) {
  const dailyConsumption = calculateDailyConsumption(medication);
  if (!dailyConsumption) return 0;
  return Math.floor(medication.currentStock / dailyConsumption);
}

export function generateTodayTasksIfNeeded() {
  const state = getState();
  const today = todayText();

  state.medications
    .filter((medication) => medication.status === "active")
    .forEach((medication) => {
      medication.scheduledTimes.map(normalizeTime).filter(Boolean).forEach((time) => {
        const id = taskIdFor(medication.id, today, time);
        const exists = state.tasks.some((task) => task.id === id);
        if (!exists) {
          state.tasks.push({
            id,
            medicationId: medication.id,
            medicationName: medication.name,
            scheduledTime: time,
            scheduledDate: today,
            doseQuantity: medication.doseQuantity,
            doseUnit: medication.doseUnit,
            instruction: medication.instruction,
            status: "pending",
          });
        }
      });
    });

  setState(state);
  return state.tasks.filter((task) => task.scheduledDate === today).sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
}

export function getTodayTasks() {
  const today = todayText();
  return getState().tasks.filter((task) => task.scheduledDate === today).sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
}

export function updateTaskStatus(taskId: string, status: TaskStatus) {
  const state = getState();
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return;
  task.status = status;
  task.completedAt = status === "completed" ? new Date().toISOString() : undefined;
  setState(state);
}

export function markTaskAsMissedOrSkipped(taskId: string, status: "missed" | "skipped", note?: string) {
  const state = getState();
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task || task.status === "completed") return;

  task.status = status;
  task.completedAt = undefined;
  state.logs.unshift({
    id: `log-${Date.now()}`,
    taskId: task.id,
    medicationId: task.medicationId,
    medicationName: task.medicationName,
    action: status,
    actionTime: new Date().toISOString(),
    note: note?.trim() || undefined,
  });
  setState(state);
}

export function markTaskAsTaken(taskId: string) {
  const state = getState();
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task || task.status === "completed") return;

  task.status = "completed";
  task.completedAt = new Date().toISOString();

  const medication = state.medications.find((item) => item.id === task.medicationId);
  if (medication) {
    const beforeStock = medication.currentStock;
    medication.currentStock = Math.max(0, medication.currentStock - task.doseQuantity);
    state.refillRecords.unshift({
      id: `stock-${Date.now()}`,
      medicationId: medication.id,
      medicationName: medication.name,
      changeType: "consume",
      changeAmount: -task.doseQuantity,
      beforeStock,
      afterStock: medication.currentStock,
      createdAt: new Date().toISOString(),
      note: "服药打卡扣减",
    });
  }

  state.logs.unshift({
    id: `log-${Date.now()}`,
    taskId: task.id,
    medicationId: task.medicationId,
    medicationName: task.medicationName,
    action: "completed",
    actionTime: new Date().toISOString(),
    note: "首页打卡记录",
  });

  setState(state);
}

export function getMedicationLogs() {
  return getState().logs.sort((a, b) => b.actionTime.localeCompare(a.actionTime));
}

export function addMedicationLog(log: Omit<MedicationLog, "id">) {
  const state = getState();
  state.logs.unshift({ id: `log-${Date.now()}`, ...log });
  setState(state);
}

export function getLogsByDate(date: string) {
  return getMedicationLogs().filter((log) => log.actionTime.slice(0, 10) === date);
}

export function calculateCompletionRate(input: MedicationTask[] | number) {
  if (Array.isArray(input)) {
    if (!input.length) return 0;
    const completed = input.filter((task) => task.status === "completed").length;
    return Math.round((completed / input.length) * 100);
  }

  const days = input;
  const since = new Date(todayText());
  since.setDate(since.getDate() - days + 1);
  const logs = getMedicationLogs().filter((log) => new Date(log.actionTime) >= since);
  if (!logs.length) return 0;
  const completed = logs.filter((log) => log.action === "completed").length;
  return Math.round((completed / logs.length) * 100);
}

export function getRefillRecords() {
  return getState().refillRecords.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function addRefillRecord(record: Omit<RefillRecord, "id" | "createdAt">) {
  const state = getState();
  state.refillRecords.unshift({ id: `stock-${Date.now()}`, createdAt: new Date().toISOString(), ...record });
  setState(state);
}

export function refillMedication(medicationId: string, amount: number) {
  const state = getState();
  const medication = state.medications.find((item) => item.id === medicationId);
  const refillAmount = Number(amount);
  if (!medication || refillAmount <= 0) return;

  const beforeStock = medication.currentStock;
  medication.currentStock += refillAmount;
  state.refillRecords.unshift({
    id: `refill-${Date.now()}`,
    medicationId: medication.id,
    medicationName: medication.name,
    changeType: "refill",
    changeAmount: refillAmount,
    beforeStock,
    afterStock: medication.currentStock,
    createdAt: new Date().toISOString(),
    note: "手动补充库存",
  });
  setState(state);
}

export function getRevisitInfo() {
  return getState().revisitInfo;
}

export function updateNextVisitDate(date: string) {
  const state = getState();
  state.revisitInfo.nextVisitDate = date;
  setState(state);
}

export function completeRevisitAndSetNext(nextDate: string, visitDate?: string) {
  const state = getState();
  state.revisitInfo.lastVisitDate = visitDate || todayText();
  state.revisitInfo.nextVisitDate = nextDate;
  setState(state);
}

export function updateReminderDaysBefore(days: number) {
  const state = getState();
  state.revisitInfo.reminderDaysBefore = Number(days) || 7;
  setState(state);
}

export function saveRevisitInfo(visitDate: string, nextVisitDate: string, reminderDaysBefore: number) {
  const state = getState();
  state.revisitInfo.lastVisitDate = visitDate || todayText();
  state.revisitInfo.nextVisitDate = nextVisitDate;
  state.revisitInfo.reminderDaysBefore = Number(reminderDaysBefore) || 7;
  setState(state);
}

export function updateNotificationSettings(settings: Partial<NotificationSettings>) {
  const state = getState();
  state.notificationSettings = { ...state.notificationSettings, ...settings };
  setState(state);
}

export function updateFamilyContact(data: Pick<DemoUser, "familyContactName" | "familyContactPhone" | "familyContactRelation">) {
  const state = getState();
  state.user = { ...state.user, ...data };
  setState(state);
}

export function updateProfile(data: Partial<DemoUser>) {
  const state = getState();
  state.user = { ...state.user, ...data };
  setState(state);
}

export function getNotificationSettings() {
  return getState().notificationSettings;
}

export function getPrescriptions() {
  return getState().prescriptions;
}

export function savePrescription(prescription: Omit<Prescription, "id">) {
  const state = getState();
  const saved = { id: `rx-${Date.now()}`, ...prescription };
  state.prescriptions.unshift(saved);
  if (prescription.visitDate) {
    state.revisitInfo.lastVisitDate = prescription.visitDate;
  }
  if (prescription.nextVisitDate) {
    state.revisitInfo.nextVisitDate = prescription.nextVisitDate;
  }
  if (prescription.conditionName) {
    const conditionName = prescription.conditionName.trim();
    const exists = state.conditions.some((item) => item.name === conditionName);
    if (conditionName && !exists) {
      state.conditions.push({ id: `condition-${Date.now()}`, name: conditionName });
    }
  }
  setState(state);
  return saved;
}

export function getReminders(): Reminder[] {
  generateTodayTasksIfNeeded();
  const state = getState();
  const todayTasks = getTodayTasks();
  const pendingCount = todayTasks.filter((task) => task.status === "pending").length;

  const taskReminder: Reminder[] = pendingCount
    ? [
        {
          id: "task-pending",
          type: "task",
          title: `今天还有 ${pendingCount} 次服药未完成`,
          description: "可在首页逐项完成打卡，记录仅用于提醒和回顾。",
          priority: "high",
          actionLabel: "去打卡",
          actionHref: "/dashboard",
        },
      ]
    : [];

  const stockReminders = state.medications
    .filter((medication) => medication.status === "active")
    .map((medication) => ({ medication, remainingDays: calculateRemainingDays(medication) }))
    .filter(({ medication, remainingDays }) => remainingDays <= medication.lowStockThresholdDays)
    .map<Reminder>(({ medication, remainingDays }) => ({
      id: `stock-${medication.id}`,
      type: "stock",
      title: `${medication.name} 预计 ${remainingDays} 天后用完`,
      description: `当前库存 ${medication.currentStock}${medication.unit}，可在药量页补充库存记录。`,
      priority: "high",
      actionLabel: "补充库存",
      actionHref: "/refill",
    }));

  const daysToVisit = daysBetween(state.revisitInfo.nextVisitDate);
  const revisitReminder: Reminder[] =
    daysToVisit !== undefined && daysToVisit <= state.revisitInfo.reminderDaysBefore
      ? [
          {
            id: "revisit-upcoming",
            type: "revisit",
            title: daysToVisit >= 0 ? `距离下次复诊还有 ${daysToVisit} 天` : "下次复诊日期已过",
            description: `${state.revisitInfo.nextVisitDate} 前后请按医生安排完成复诊续方。`,
            priority: "medium",
            actionLabel: "查看复诊",
            actionHref: "/refill",
          },
        ]
      : [];

  const sevenDaysAgo = new Date(todayText());
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const missedCount = state.logs.filter((log) => new Date(log.actionTime) >= sevenDaysAgo && log.action !== "completed").length;
  const missedReminder: Reminder[] = missedCount
    ? [
        {
          id: "missed-recent",
          type: "missed",
          title: `近 7 天有 ${missedCount} 次未完成服药记录`,
          description: "可在记录页查看漏服或跳过情况，便于复诊时说明。",
          priority: "low",
          actionLabel: "查看记录",
          actionHref: "/logs",
        },
      ]
    : [];

  return [...taskReminder, ...stockReminders, ...revisitReminder, ...missedReminder];
}

export function getSevenDayTrend() {
  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(todayText());
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    const logs = getLogsByDate(key);
    const rate = logs.length ? Math.round((logs.filter((log) => log.action === "completed").length / logs.length) * 100) : 0;
    return { date: key.slice(5), rate };
  });
}

export function getDaysToNextVisit() {
  return daysBetween(getState().revisitInfo.nextVisitDate);
}
