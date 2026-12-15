import type { AppData, BreakQuota, HumanSource, TaskEntry } from "./types";

export type { BreakQuota };

export type BreakActivity = "quran" | "sport" | "fun";

export const DAILY_QUOTA_MINUTES = 20;
export const BREAK_ACTIVITIES: BreakActivity[] = ["quran", "sport", "fun"];

export function dayKey(now = new Date()): string {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

// الأسبوع المصري يبدأ يوم السبت.
export function weekKey(now = new Date()): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const offset = (date.getDay() + 1) % 7;
  date.setDate(date.getDate() - offset);
  return dayKey(date);
}

export function weekKeyOfDay(key: string): string {
  return weekKey(parseDayKey(key));
}

export function previousWeekKey(now = new Date()): string {
  const start = parseDayKey(weekKey(now));
  start.setDate(start.getDate() - 7);
  return dayKey(start);
}

export function formatDayAr(key: string): string {
  return parseDayKey(key).toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function formatWeekAr(key: string): string {
  const start = parseDayKey(key);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const fmt = (date: Date) => date.toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
  return `${fmt(start)} – ${fmt(end)}`;
}

function originDay(task: TaskEntry): string {
  return task.originDay ?? task.dayKey ?? dayKey(new Date(task.createdAt));
}

export function ensureDay(data: AppData, now = new Date()) {
  const key = dayKey(now);
  data.tasks ||= [];
  if (!data.breakQuota || data.breakQuota.dayKey !== key)
    data.breakQuota = { dayKey: key, quranMinutes: 0, sportMinutes: 0, funMinutes: 0 };
  data.dhikr ||= { dayKey: key, istighfar: 0, salah: 0, points: 0 };
  if (data.dhikr.dayKey !== key) data.dhikr = { dayKey: key, istighfar: 0, salah: 0, points: 0 };
  if (!data.prayerDone || data.prayerDone.dayKey !== key)
    data.prayerDone = { dayKey: key, times: [] };
}

// الترحيل التلقائي: أي مهمة من يوم سابق لم تُنجز تنتقل إلى «المراكمات».
// يوم المهمة الأصلي (originDay) لا يتغير أبدًا، عشان نسبة أسبوعها تتحسب بأثر رجعي.
export function rollOverTasks(data: AppData, now = new Date()) {
  ensureDay(data, now);
  const today = dayKey(now);
  for (const task of data.tasks!) {
    task.originDay = originDay(task);
    task.dayKey = task.originDay;
    if (!task.done && task.originDay < today) task.carried = true;
  }
}

export function addTask(data: AppData, text: string, now = new Date()) {
  rollOverTasks(data, now);
  const clean = text.trim().slice(0, 200);
  if (!clean) return null;
  const today = dayKey(now);
  const task: TaskEntry = {
    id: `t_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
    text: clean,
    createdAt: now.getTime(),
    dayKey: today,
    originDay: today,
    done: false,
  };
  data.tasks!.push(task);
  return task;
}

export function toggleTask(data: AppData, id: string, now = new Date()) {
  const task = data.tasks?.find((entry) => entry.id === id);
  if (!task) return;
  task.done = !task.done;
  if (task.done) task.doneAt = now.getTime();
  else delete task.doneAt;
}

export function completeTask(data: AppData, id: string, now = new Date()) {
  const task = data.tasks?.find((entry) => entry.id === id);
  if (!task || task.done) return;
  task.done = true;
  task.doneAt = now.getTime();
}

export function deleteTask(data: AppData, id: string) {
  data.tasks = (data.tasks ?? []).filter((entry) => entry.id !== id);
}

export function todayTasks(data: AppData, now = new Date()): TaskEntry[] {
  const today = dayKey(now);
  return (data.tasks ?? []).filter((task) => originDay(task) === today);
}

// المراكمات: مهام أيام سابقة لسه ما خلصتش، + اللي خلصت منها النهارده (عشان تشوف أثرها).
export function backlogTasks(data: AppData, now = new Date()): TaskEntry[] {
  const today = dayKey(now);
  return (data.tasks ?? [])
    .filter(
      (task) =>
        originDay(task) < today &&
        (!task.done || (task.doneAt !== undefined && dayKey(new Date(task.doneAt)) === today)),
    )
    .sort((a, b) => originDay(a).localeCompare(originDay(b)));
}

export interface WeekStats {
  weekKey: string;
  total: number;
  done: number;
  percent: number;
  undone: TaskEntry[];
}

// نسبة الإنجاز بأثر رجعي: كل مهمة تُحسب لأسبوع إنشائها، فإنجازها لاحقًا يرفع نسبة أسبوعها.
export function weekStats(data: AppData, key: string): WeekStats {
  const tasks = (data.tasks ?? []).filter((task) => weekKeyOfDay(originDay(task)) === key);
  const done = tasks.filter((task) => task.done).length;
  return {
    weekKey: key,
    total: tasks.length,
    done,
    percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    undone: tasks.filter((task) => !task.done),
  };
}

export function weekPercent(data: AppData, now = new Date(), sourceWeek?: string): number {
  return weekStats(data, sourceWeek ?? weekKey(now)).percent;
}

export function pastWeeks(data: AppData, now = new Date(), limit = 6): WeekStats[] {
  const current = weekKey(now);
  const keys = new Set<string>();
  for (const task of data.tasks ?? []) {
    const key = weekKeyOfDay(originDay(task));
    if (key < current) keys.add(key);
  }
  return [...keys]
    .sort((a, b) => b.localeCompare(a))
    .slice(0, limit)
    .map((key) => weekStats(data, key));
}

// ميزانية الأنشطة اليومية: 20 دقيقة لكل نشاط، والاختيار عشوائي من المتبقي.
export const ACTIVITY_LABELS: Record<BreakActivity, string> = {
  quran: "قرآن",
  sport: "رياضة",
  fun: "ترفيه / لعب",
};

export const ACTIVITY_HINTS: Record<BreakActivity, string> = {
  quran: "اقرأ وردك بهدوء أو اسمع لقارئك المفضل.",
  sport: "اتحرك: ضغط، سكوات، إطالة، أو مشي سريع.",
  fun: "العب حاجة تحبها أو اتكلم مع حد بتحبه — بعيد عن السوشيال.",
};

function usedOf(quota: BreakQuota, activity: BreakActivity): number {
  if (activity === "quran") return quota.quranMinutes;
  if (activity === "sport") return quota.sportMinutes;
  return quota.funMinutes;
}

function setUsed(quota: BreakQuota, activity: BreakActivity, value: number) {
  const clamped = Math.max(0, Math.min(DAILY_QUOTA_MINUTES, value));
  if (activity === "quran") quota.quranMinutes = clamped;
  else if (activity === "sport") quota.sportMinutes = clamped;
  else quota.funMinutes = clamped;
}

export function remainingQuota(quota: BreakQuota): Record<BreakActivity, number> {
  return {
    quran: Math.max(0, DAILY_QUOTA_MINUTES - quota.quranMinutes),
    sport: Math.max(0, DAILY_QUOTA_MINUTES - quota.sportMinutes),
    fun: Math.max(0, DAILY_QUOTA_MINUTES - quota.funMinutes),
  };
}

export function pickActivity(
  quota: BreakQuota,
  exclude?: BreakActivity | null,
  random = Math.random,
): BreakActivity | null {
  const remaining = remainingQuota(quota);
  const available = BREAK_ACTIVITIES.filter((kind) => kind !== exclude && remaining[kind] > 0);
  if (!available.length) return null;
  return available[Math.floor(random() * available.length)]!;
}

/** Deducts up to `minutes` from the activity and returns how many minutes were actually taken. */
export function deductQuota(quota: BreakQuota, activity: BreakActivity, minutes: number): number {
  const taken = Math.min(Math.max(0, minutes), remainingQuota(quota)[activity]);
  setUsed(quota, activity, usedOf(quota, activity) + taken);
  return taken;
}

export function refundQuota(quota: BreakQuota, activity: BreakActivity, minutes: number) {
  setUsed(quota, activity, usedOf(quota, activity) - Math.max(0, minutes));
}

// مؤشر «إنجازات إنسان».
export function addHumanPoint(data: AppData, source: HumanSource = "cards") {
  data.humanScore = (data.humanScore ?? 0) + 1;
  data.humanBreakdown ||= { cards: 0, dhikr: 0, prayers: 0 };
  data.humanBreakdown[source] += 1;
}

// مسبحة الذكر: كل 100 ذكر في اليوم = نقطة.
export function recordDhikr(data: AppData, kind: "istighfar" | "salah", now = new Date()) {
  ensureDay(data, now);
  const dhikr = data.dhikr!;
  dhikr[kind] += 1;
  const earned = Math.floor((dhikr.istighfar + dhikr.salah) / 100);
  if (earned > dhikr.points) {
    dhikr.points = earned;
    addHumanPoint(data, "dhikr");
    return true;
  }
  return false;
}

// تفقد الغياب: رسالة ترحيبية بعد 4 ساعات من آخر نشاط.
export const ABSENCE_MS = 4 * 60 * 60 * 1000;

export const ABSENCE_MESSAGES = [
  "غيبت ليه يا بطل؟ مستقبلك مستنيك!",
  "وحشتنا يا بطل! يلا نكمل اللي بدأناه.",
  "رجعت؟ كده تمام. خطوة صغيرة النهارده تفرق كتير.",
  "أهلًا بيك تاني يا نجم، حلمك لسه مستنيك.",
];

export function isAbsent(lastActive: number | undefined, now = Date.now()): boolean {
  if (!lastActive) return false;
  return now - lastActive > ABSENCE_MS;
}

export function touchActivity(data: AppData, now = new Date()) {
  data.lastActive = now.getTime();
}
