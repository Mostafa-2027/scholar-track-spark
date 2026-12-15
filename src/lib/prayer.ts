// م٤: جلب مواقيت الصلاة (القاهرة) من Aladhan API المجاني.
export interface PrayerTimes {
  dateKey: string;
  times: Record<string, string>; // 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha' -> 'HH:MM' (24h)
}

const PRAYER_NAMES_AR: Record<string, string> = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};

export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;

export function prayerNameAr(name: string): string {
  return PRAYER_NAMES_AR[name] ?? name;
}

function todayKey(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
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

function parseTime(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

export function currentPrayer(times: PrayerTimes, now = new Date()): string | null {
  if (times.dateKey !== todayKey()) return null;
  const minutes = now.getHours() * 60 + now.getMinutes();
  for (const name of PRAYERS) {
    const value = times.times[name];
    if (!value) continue;
    if (minutes >= parseTime(value) && minutes < parseTime(value) + 15) return name;
  }
  return null;
}

export async function fetchPrayerTimes(): Promise<PrayerTimes> {
  const date = new Date();
  const url = `https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5&date=${String(date.getDate()).padStart(2, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`aladhan ${response.status}`);
  const payload = (await response.json()) as { data?: { timings?: Record<string, string> } };
  const timings = payload.data?.timings;
  if (!timings) throw new Error("aladhan: no timings");
  const times: Record<string, string> = {};
  for (const name of PRAYERS) {
    const value = timings[name];
    if (value) times[name] = to24h(value);
  }
  return { dateKey: todayKey(), times };
}
