import type { AppData, BreakQuota, TaskEntry, WeekRecord } from "./types";

export type { BreakQuota };

export type BreakActivity = "quran" | "sport" | "fun";

export const DAILY_QUOTA_MINUTES = 20;

export function weekKey(now = new Date()): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = (date.getDay() + 1) % 7; // Saturday = 0 (Egyptian week)
  date.setDate(date.getDate() - day);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function ensureDay(data: AppData, now = new Date()) {
  const key = dayKey(now);
  data.tasks ||= [];
  data.breakQuota ||= { dayKey: key, quranMinutes: 0, sportMinutes: 0, funMinutes: 0 };
  if (data.breakQuota.dayKey !== key)
    data.breakQuota = { dayKey: key, quranMinutes: 0, sportMinutes: 0, funMinutes: 0 };
  data.dhikr ||= { dayKey: key, istighfar: 0, salah: 0, points: 0 };
  if (data.dhikr.dayKey !== key)
    data.dhikr = { dayKey: key, istighfar: 0, salah: 0, points: data.dhikr.points };
}

function dayKey(now = new Date()): string {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

// م١: الترحيل التلقائي — في بداية يوم جديد، المهام غير المكتملة تنتقل للمراكمات.
export function rollOverTasks(data: AppData, now = new Date()) {
  ensureDay(data, now);
  const today = dayKey(now);
  for (const task of data.tasks!) {
    if (!task.done && task.dayKey !== today) {
      task.dayKey = today;
      task.carried = true;
    }
  }
}

export function addTask(data: AppData, text: string, now = new Date()) {
  rollOverTasks(data, now);
  const task: TaskEntry = {
    id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    text: text.trim(),
    createdAt: Date.now(),
    dayKey: dayKey(now),
    done: false,
  };
  data.tasks!.push(task);
  const record = weekRecord(data, now);
  record!.totalTasks += 1;
  return task;
}

export function completeTask(data: AppData, id: string, now = new Date()) {
  const task = data.tasks!.find((entry) => entry.id === id);
  if (!task || task.done) return;
  task.done = true;
  task.doneAt = Date.now();
  if (task.carried) {
    const record = weekRecord(data, now, task.dayKey);
    if (record) {
      record.doneFromCarry += 1;
      if (!record.carriedIds.includes(task.id)) record.carriedIds.push(task.id);
    }
  }
}

export function deleteTask(data: AppData, id: string, now = new Date()) {
  const task = data.tasks!.find((entry) => entry.id === id);
  if (!task) return;
  data.tasks = data.tasks!.filter((entry) => entry.id !== id);
  const record = data.weeks?.[weekKey(now)];
  if (record && record.totalTasks > 0) record.totalTasks -= 1;
}

export function weekRecord(
  data: AppData,
  now = new Date(),
  sourceWeek?: string,
): WeekRecord | undefined {
  if (sourceWeek) {
    data.weeks ||= {};
    data.weeks[sourceWeek] ||= {
      weekKey: sourceWeek,
      totalTasks: 0,
      doneFromCarry: 0,
      carriedIds: [],
    };
    return data.weeks[sourceWeek];
  }
  data.weeks ||= {};
  const key = weekKey(now);
  data.weeks[key] ||= { weekKey: key, totalTasks: 0, doneFromCarry: 0, carriedIds: [] };
  return data.weeks[key];
}

// نسبة الإنجاز بأثر رجعي: المهام المنجزة + المهام المنجزة من المراكمات لهذا الأسبوع.
export function weekPercent(data: AppData, now = new Date(), sourceWeek?: string): number {
  const key = sourceWeek ?? weekKey(now);
  const record = data.weeks?.[key];
  if (!record || record.totalTasks === 0) return 0;
  const weekStart = new Date(key.replace(/-/g, "/"));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const doneThisWeek = data.tasks!.filter(
    (task) =>
      task.done &&
      task.doneAt &&
      task.doneAt >= weekStart.getTime() &&
      task.doneAt < weekEnd.getTime() &&
      !task.carried,
  ).length;
  return Math.min(
    100,
    Math.round(((doneThisWeek + record.doneFromCarry) / record.totalTasks) * 100),
  );
}

// م٣: ميزانية الأنشطة — يختار عشوائيًا من الأنشطة المتبقية في الرصيد.
export const ACTIVITY_LABELS: Record<BreakActivity, string> = {
  quran: "قرآن 📖",
  sport: "رياضة 🏃",
  fun: "ترفيه 🎮",
};

export function remainingQuota(quota: BreakQuota): Record<BreakActivity, number> {
  return {
    quran: Math.max(0, DAILY_QUOTA_MINUTES - quota.quranMinutes),
    sport: Math.max(0, DAILY_QUOTA_MINUTES - quota.sportMinutes),
    fun: Math.max(0, DAILY_QUOTA_MINUTES - quota.funMinutes),
  };
}

export function pickActivity(quota: BreakQuota): BreakActivity | null {
  const remaining = remainingQuota(quota);
  const available: BreakActivity[] = [];
  for (const key of ["quran", "sport", "fun"] as BreakActivity[]) {
    if (remaining[key] > 0) available.push(key);
    for (let i = 0; i < Math.min(3, Math.ceil(remaining[key] / 5)); i++) available.push(key); // weighted
  }
  if (!available.length) return null;
  return available[Math.floor(Math.random() * available.length)]!;
}

export function deductQuota(quota: BreakQuota, activity: BreakActivity, minutes: number) {
  if (activity === "quran")
    quota.quranMinutes = Math.min(DAILY_QUOTA_MINUTES, quota.quranMinutes + minutes);
  else if (activity === "sport")
    quota.sportMinutes = Math.min(DAILY_QUOTA_MINUTES, quota.sportMinutes + minutes);
  else quota.funMinutes = Math.min(DAILY_QUOTA_MINUTES, quota.funMinutes + minutes);
}

// م٣: مسبحة الذكر — كل 100 ذكر يوميًا = نقطة في مؤشر "إنجازات إنسان".
export function recordDhikr(data: AppData, kind: "istighfar" | "salah", now = new Date()) {
  ensureDay(data, now);
  const dhikr = data.dhikr!;
  dhikr[kind] += 1;
  const total = dhikr.istighfar + dhikr.salah;
  const earned = Math.floor(total / 100);
  if (earned > dhikr.points) {
    dhikr.points = earned;
    data.humanScore = (data.humanScore ?? 0) + 1;
    return true;
  }
  return false;
}

export function addHumanPoint(data: AppData) {
  data.humanScore = (data.humanScore ?? 0) + 1;
}

// م٢: تفقد الغياب — رسالة ترحيبية بعد 4 ساعات من آخر نشاط.
export const ABSENCE_MS = 4 * 60 * 60 * 1000;

export const ABSENCE_MESSAGES = [
  "غيبت ليه يا بطل؟ مستقبلك مستنيك!",
  "نورت الموقع تاني يا نجم 🌟 كنا مشتاقين!",
  "الهمسة: المذاكرة اليوم = فرحة بكرة ❤️ يلا نكمل!",
  "رجعت من غير ما نحس، فرحتنا كبيرة يا بطل 🎉",
];

export function isAbsent(data: AppData, now = new Date()): boolean {
  if (!data.lastActive) return false;
  return now.getTime() - data.lastActive > ABSENCE_MS;
}

export function touchActivity(data: AppData, now = new Date()) {
  data.lastActive = now.getTime();
}
