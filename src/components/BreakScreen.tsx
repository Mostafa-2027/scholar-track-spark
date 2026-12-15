import { useMemo, useState } from "react";
import { Activity, Dumbbell, Gamepad2, Heart, BookOpen, RefreshCcw } from "lucide-react";
import type { AppData } from "../lib/types";
import {
  ACTIVITY_LABELS,
  DAILY_QUOTA_MINUTES,
  pickActivity,
  remainingQuota,
  type BreakActivity,
  type BreakQuota,
} from "../lib/wellbeing";
import { INFO_CARDS, type InfoCard } from "../lib/info-cards";
import { Button } from "./ui/button";

interface Props {
  data: AppData;
  activity: BreakActivity | null;
  onChangeActivity: (next: BreakActivity) => void;
  onDhikr: (kind: "istighfar" | "salah") => void;
  onFavorite: (card: InfoCard) => void;
  onFavoritePoint?: (() => void) | undefined;
  humanScore: number;
}

const KIND_ICONS = { quran: BookOpen, sport: Dumbbell, fun: Gamepad2 } as const;

export default function BreakScreen({
  data,
  activity,
  onChangeActivity,
  onDhikr,
  onFavorite,
  onFavoritePoint,
  humanScore,
}: Props) {
  const [card, setCard] = useState(() => randomCard(data.usedCardIds ?? []));
  const quota = data.breakQuota ?? { dayKey: "", quranMinutes: 0, sportMinutes: 0, funMinutes: 0 };
  const remaining = remainingQuota(quota);
  const dhikr = data.dhikr!;

  const favorite = () => {
    onFavorite(card);
    onFavoritePoint?.();
    setCard(randomCard(data.usedCardIds ?? []));
  };

  const next = activity ? pickNext(quota, activity) : null;

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-up" aria-label="شاشة الراحة">
      <section className="card p-6 text-center">
        <h2 className="font-display text-2xl font-bold text-brand-300">وقت الراحة ☕</h2>
        <p className="mt-2 text-sm text-ink-muted">
          {activity ? (
            <>
              النشاط المقترح:{" "}
              <span className="font-bold text-ink-strong">{ACTIVITY_LABELS[activity]}</span> —
              استمتع فيه.
            </>
          ) : (
            "خلصت رصيد الأنشطة، عجّبك تكمل مذاكرة؟ 💪"
          )}
        </p>
        {activity && next && next !== activity && (
          <Button
            variant="outline"
            className="btn-ghost mt-4 h-auto"
            onClick={() => onChangeActivity(next)}
          >
            <RefreshCcw />
            بدّل نشاطي
          </Button>
        )}
      </section>

      <section className="card p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
          <Activity className="h-4 w-4 text-brand-300" />
          رصيد الأنشطة اليوم (20 دقيقة لكل نشاط)
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {(Object.keys(ACTIVITY_LABELS) as BreakActivity[]).map((kind) => {
            const Icon = KIND_ICONS[kind];
            return (
              <div
                key={kind}
                className="rounded-xl border border-night-700 bg-night-800/40 p-3 text-center"
              >
                <Icon className="mx-auto h-5 w-5 text-brand-300" />
                <p className="mt-1 text-xs text-ink-soft">{ACTIVITY_LABELS[kind]}</p>
                <p className="text-sm font-black text-ink-strong">
                  {DAILY_QUOTA_MINUTES - remaining[kind]}/{DAILY_QUOTA_MINUTES} د
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card p-5" aria-live="polite">
        <span className="rounded-full bg-brand-500/15 px-3 py-1 text-[10px] font-bold text-brand-300">
          {card.category}
        </span>
        <p className="mt-3 leading-8 text-ink-strong">{card.text}</p>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="btn-ghost h-auto" onClick={favorite}>
            <Heart className="fill-rose-400 text-rose-400" />
            استفدت ❤️
          </Button>
          <Button
            variant="outline"
            className="btn-ghost h-auto"
            onClick={() => setCard(randomCard(data.usedCardIds ?? []))}
          >
            <RefreshCcw />
            بطاقة تانية
          </Button>
        </div>
      </section>

      <section className="card p-5">
        <h3 className="mb-3 font-bold">مسبحة الذكر السريعة</h3>
        <div className="flex flex-wrap gap-3">
          <DhikrButton
            label="استغفر الله"
            count={dhikr.istighfar}
            onClick={() => onDhikr("istighfar")}
          />
          <DhikrButton
            label="اللهم صلِّ وسلم على نبينا محمد"
            count={dhikr.salah}
            onClick={() => onDhikr("salah")}
          />
        </div>
        <p className="mt-3 text-xs text-ink-soft">
          كل 100 ذكر في اليوم = نقطة في «إنجازات إنسان» ({humanScore} نقطة).
        </p>
      </section>
    </div>
  );
}

function DhikrButton({
  label,
  count,
  onClick,
}: {
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex min-w-32 flex-col items-center gap-1 rounded-xl border border-night-700 bg-night-800/40 px-4 py-3 transition-all hover:bg-night-800"
      aria-label={`${label} — العدد ${count}`}
    >
      <span className="text-sm font-bold text-ink-strong">{label}</span>
      <span className="text-lg font-black tabular-nums text-brand-300" dir="ltr">
        {count}
      </span>
    </button>
  );
}

function randomCard(used: string[]) {
  let pool = INFO_CARDS.filter((entry) => !used.includes(entry.id));
  if (!pool.length) pool = INFO_CARDS;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

function pickNext(quota: BreakQuota, current: BreakActivity): BreakActivity | null {
  const candidates = (["quran", "sport", "fun"] as BreakActivity[]).filter(
    (kind) => kind !== current && remainingQuota(quota)[kind] > 0,
  );
  return candidates.length ? candidates[Math.floor(Math.random() * candidates.length)]! : current;
}
