// وقفة الصلاة: مواقيت القاهرة من Aladhan API المجاني (الهيئة المصرية العامة للمساحة، method=5).
export interface PrayerTimes {
  dateKey: string;
  times: Record<string, string>; // 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha' -> 'HH:MM' (24h, Cairo)
}

export interface ActivePrayer {
  name: string;
  endsAt: number;
}

export const PRAYER_LOCK_MINUTES = 15;
export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
const CAIRO_TZ = "Africa/Cairo";
const CACHE_KEY = "thanaweya_prayer_times";

const PRAYER_NAMES_AR: Record<string, string> = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};

export function prayerNameAr(name: string): string {
  return PRAYER_NAMES_AR[name] ?? name;
}

export function cairoClock(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return {
    dateKey: `${get("year")}-${get("month")}-${get("day")}`,
    seconds: Number(get("hour")) * 3600 + Number(get("minute")) * 60 + Number(get("second")),
  };
}

function to24h(time: string): string {
  const [clock, period] = time.trim().split(/\s+/);
  const [hours, minutes] = (clock ?? "").split(":").map(Number);
  let h = hours ?? 0;
  const m = minutes ?? 0;
  if ((period ?? "").toUpperCase().startsWith("PM") && h !== 12) h += 12;
  if ((period ?? "").toUpperCase().startsWith("AM") && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function toSeconds(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 3600 + (m ?? 0) * 60;
}

/** Returns the prayer whose 15-minute lock window contains `now` (Cairo time), if any. */
export function activePrayer(times: PrayerTimes, now = new Date()): ActivePrayer | null {
  const clock = cairoClock(now);
  if (times.dateKey !== clock.dateKey) return null;
  for (const name of PRAYERS) {
    const value = times.times[name];
    if (!value) continue;
    const start = toSeconds(value);
    const end = start + PRAYER_LOCK_MINUTES * 60;
    if (clock.seconds >= start && clock.seconds < end)
      return { name, endsAt: now.getTime() + (end - clock.seconds) * 1000 };
  }
  return null;
}

export function currentPrayer(times: PrayerTimes, now = new Date()): string | null {
  return activePrayer(times, now)?.name ?? null;
}

function readCache(dateKey: string): PrayerTimes | null {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as PrayerTimes | null;
    return cached?.dateKey === dateKey && cached.times ? cached : null;
  } catch {
    return null;
  }
}

export async function fetchPrayerTimes(): Promise<PrayerTimes> {
  const { dateKey } = cairoClock();
  const cached = readCache(dateKey);
  if (cached) return cached;
  const [y, m, d] = dateKey.split("-");
  const url = `https://api.aladhan.com/v1/timingsByCity/${d}-${m}-${y}?city=Cairo&country=Egypt&method=5`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`aladhan ${response.status}`);
  const payload = (await response.json()) as { data?: { timings?: Record<string, string> } };
  const timings = payload.data?.timings;
  if (!timings) throw new Error("aladhan: no timings");
  const times: Record<string, string> = {};
  for (const name of PRAYERS) {
    const value = timings[name];
    if (value) times[name] = to24h(value.replace(/\s*\(.*\)$/, ""));
  }
  const result = { dateKey, times };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(result));
  } catch {
    /* cache is optional */
  }
  return result;
}
