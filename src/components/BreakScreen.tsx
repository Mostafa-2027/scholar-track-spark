import { useEffect, useState } from "react";
import { BookOpen, Dumbbell, Gamepad2, Heart, RefreshCcw, Shuffle } from "lucide-react";
import type { AppData } from "../lib/types";
import {
  ACTIVITY_HINTS,
  ACTIVITY_LABELS,
  BREAK_ACTIVITIES,
  DAILY_QUOTA_MINUTES,
  remainingQuota,
  type BreakActivity,
} from "../lib/wellbeing";
import { INFO_CARDS, type InfoCard } from "../lib/info-cards";
import { Button } from "./ui/button";

interface Props {
  data: AppData;
  activity: BreakActivity | null;
  minutes: number;
  canSwap: boolean;
  onSwap: () => void;
  onDhikr: (kind: "istighfar" | "salah") => void;
  onFavorite: (card: InfoCard) => void;
  onCardShown: (id: string) => void;
}

const KIND_ICONS = { quran: BookOpen, sport: Dumbbell, fun: Gamepad2 } as const;

export function nextCard(data: AppData, skip?: string): InfoCard {
  const favorites = new Set((data.favoriteCards ?? []).map((card) => card.id));
  const used = new Set(data.usedCardIds ?? []);
  let pool = INFO_CARDS.filter(
    (card) => !favorites.has(card.id) && !used.has(card.id) && card.id !== skip,
  );
  if (!pool.length) pool = INFO_CARDS.filter((card) => !favorites.has(card.id) && card.id !== skip);
  if (!pool.length) pool = INFO_CARDS;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

export default function BreakScreen({
  data,
  activity,
  minutes,
  canSwap,
  onSwap,
  onDhikr,
  onFavorite,
  onCardShown,
}: Props) {
  const [card, setCard] = useState(() => nextCard(data));
  const [saved, setSaved] = useState(false);
  const quota = data.breakQuota ?? { dayKey: "", quranMinutes: 0, sportMinutes: 0, funMinutes: 0 };
  const remaining = remainingQuota(quota);
  const dhikr = data.dhikr ?? { dayKey: "", istighfar: 0, salah: 0, points: 0 };
  const dhikrTotal = dhikr.istighfar + dhikr.salah;
  const Icon = activity ? KIND_ICONS[activity] : null;

  useEffect(() => {
    onCardShown(card.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.id]);

  const favorite = () => {
    onFavorite(card);
    setSaved(true);
    window.setTimeout(() => {
      setSaved(false);
      setCard(nextCard(data, card.id));
    }, 900);
  };

  return (
    <div className="mx-auto max-w-xl space-y-5 animate-fade-up" aria-label="شاشة الراحة">
      <section className="card p-6 text-center">
        <p className="text-xs font-bold text-ink-soft">نشاط الراحة</p>
        {activity && Icon ? (
          <>
            <div className="mx-auto mt-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/15">
              <Icon className="h-7 w-7 text-brand-300" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-brand-300">
              {ACTIVITY_LABELS[activity]} · {minutes} دقيقة
            </h2>
            <p className="mt-2 text-sm leading-7 text-ink-muted">{ACTIVITY_HINTS[activity]}</p>
            {canSwap && (
              <Button variant="outline" className="btn-ghost mt-4 h-auto" onClick={onSwap}>
                <Shuffle />
                بدّل نشاطي
              </Button>
            )}
          </>
        ) : (
          <p className="mt-3 text-sm leading-7 text-ink-muted">
            خلّصت رصيد الأنشطة النهارده. ريّح دماغك، واشرب مية، وارجع بتركيز.
          </p>
        )}
        <div className="mt-5 grid grid-cols-3 gap-2">
          {BREAK_ACTIVITIES.map((kind) => (
            <div key={kind} className="rounded-xl bg-night-800/40 px-2 py-2">
              <p className="text-[11px] text-ink-soft">{ACTIVITY_LABELS[kind]}</p>
              <p className="text-xs font-bold tabular-nums text-ink-strong">
                باقي {remaining[kind]}/{DAILY_QUOTA_MINUTES} د
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5" aria-live="polite">
        <span className="rounded-full bg-brand-500/15 px-3 py-1 text-[11px] font-bold text-brand-300">
          {card.category}
        </span>
        <p className="mt-3 leading-8 text-ink-strong text-pretty">{card.text}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="btn-ghost h-auto"
            onClick={favorite}
            disabled={saved}
          >
            <Heart className="fill-rose-400 text-rose-400" />
            {saved ? "اتحفظت في المفضلة" : "استفدت ❤️"}
          </Button>
          <Button
            variant="outline"
            className="btn-ghost h-auto"
            onClick={() => setCard(nextCard(data, card.id))}
          >
            <RefreshCcw />
            بطاقة تانية
          </Button>
        </div>
      </section>

      <section className="card p-5">
        <h3 className="mb-3 font-bold">مسبحة الذكر</h3>
        <div className="grid grid-cols-2 gap-3">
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
          النهارده: <span className="tabular-nums">{dhikrTotal}</span> ذكر · باقي{" "}
          <span className="tabular-nums">{100 - (dhikrTotal % 100)}</span> للنقطة الجاية في
          «إنجازات إنسان».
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
      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-night-700 bg-night-800/40 px-3 py-4 transition-all hover:bg-night-800 active:scale-95"
      aria-label={`${label} — العدد ${count}`}
    >
      <span className="text-center text-sm font-bold leading-6 text-ink-strong">{label}</span>
      <span className="text-2xl font-black tabular-nums text-brand-300" dir="ltr">
        {count}
      </span>
    </button>
  );
}
