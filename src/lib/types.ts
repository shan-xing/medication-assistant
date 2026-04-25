export type TaskStatus = "pending" | "completed" | "missed" | "skipped";
export type MedicationStatus = "active" | "paused" | "stopped";
export type ReminderPriority = "high" | "medium" | "low";
export type RefillChangeType = "consume" | "refill" | "adjust";

export type DemoUser = {
  id: string;
  name: string;
  contact: string;
  authMode?: "guest" | "loggedIn";
  phone?: string;
  email?: string;
  birthDate?: string;
  gender?: string;
  onboardingCompleted: boolean;
  onboardingSkipped?: boolean;
  familyContactName?: string;
  familyContactPhone?: string;
  familyContactRelation?: string;
};

export type ChronicCondition = {
  id: string;
  name: string;
  diagnosedDate?: string;
  notes?: string;
};

export type Medication = {
  id: string;
  name: string;
  specification: string;
  unit: string;
  currentStock: number;
  doseQuantity: number;
  doseUnit: string;
  scheduledTimes: string[];
  instruction: string;
  lowStockThresholdDays: number;
  status: MedicationStatus;
  notes?: string;
};

export type MedicationTask = {
  id: string;
  medicationId: string;
  medicationName: string;
  scheduledTime: string;
  scheduledDate: string;
  doseQuantity: number;
  doseUnit: string;
  instruction: string;
  status: TaskStatus;
  completedAt?: string;
};

export type MedicationLog = {
  id: string;
  taskId?: string;
  medicationId: string;
  medicationName: string;
  action: TaskStatus;
  actionTime: string;
  note?: string;
};

export type Prescription = {
  id: string;
  title: string;
  conditionName?: string;
  hospitalName?: string;
  platformName?: string;
  doctorName?: string;
  visitDate: string;
  nextVisitDate?: string;
  imagePreviewUrl?: string;
  notes?: string;
};

export type RefillRecord = {
  id: string;
  medicationId: string;
  medicationName: string;
  changeType: RefillChangeType;
  changeAmount: number;
  beforeStock: number;
  afterStock: number;
  createdAt: string;
  note?: string;
};

export type RevisitInfo = {
  lastVisitDate?: string;
  nextVisitDate?: string;
  reminderDaysBefore: number;
};

export type Reminder = {
  id: string;
  type: "task" | "stock" | "revisit" | "missed";
  title: string;
  description: string;
  priority: ReminderPriority;
  actionLabel: string;
  actionHref: string;
};

export type NotificationSettings = {
  enableBrowserNotification: boolean;
  enableEmailNotification: boolean;
  enableSmsNotification: boolean;
  quietStartTime?: string;
  quietEndTime?: string;
};

export type DemoState = {
  user: DemoUser;
  conditions: ChronicCondition[];
  medications: Medication[];
  tasks: MedicationTask[];
  logs: MedicationLog[];
  prescriptions: Prescription[];
  refillRecords: RefillRecord[];
  revisitInfo: RevisitInfo;
  notificationSettings: NotificationSettings;
};
