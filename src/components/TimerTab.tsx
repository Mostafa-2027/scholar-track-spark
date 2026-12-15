import { useEffect, useRef, useState } from "react";
import { Brain, Pause, Play, RotateCcw, BellOff, X } from "lucide-react";
import { startAlarm, unlockAudio, validTimerMinutes } from "../lib/sound";
import { Button } from "./ui/button";
import BreakScreen from "./BreakScreen";
import type { AppData, BreakQuota } from "../lib/types";
import {
  ACTIVITY_LABELS,
  addHumanPoint,
  deductQuota,
  ensureDay,
  pickActivity,
  recordDhikr,
  refundQuota,
  remainingQuota,
  type BreakActivity,
} from "../lib/wellbeing";
import type { InfoCard } from "../lib/info-cards";

const FOCUS_MESSAGES = [
  "يلا يا بطل مستقبلك مستنيك",
  "رجعنا للتركيز. كل دقيقة دلوقتي بتقربك من حلمك.",
  "يلا يا بطل، الجلسة دي هتفرق.",
  "ركّز يا نجم، النجاح مجموع جلسات زي دي.",
  "ريّحت؟ يلا نكمل بنفس الحماس.",
];

const EMPTY_QUOTA: BreakQuota = { dayKey: "", quranMinutes: 0, sportMinutes: 0, funMinutes: 0 };

interface Props {
  data: AppData;
  mutate: (fn: (draft: AppData) => void) => void;
  onSessionMinutes: (minutes: number) => void;
  /** True while the prayer lock is shown: the timer pauses and resumes afterwards. */
  locked?: boolean;
}

export default function TimerTab({ data, mutate, onSessionMinutes, locked = false }: Props) {
  const [study, setStudy] = useState(50);
  const [rest, setRest] = useState(10);
  const [phase, setPhase] = useState<"study" | "break">("study");
  const [remaining, setRemaining] = useState(50 * 60);
  const [running, setRunning] = useState(false);
  const [ringing, setRinging] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [activity, setActivity] = useState<BreakActivity | null>(null);
  const [activityMinutes, setActivityMinutes] = useState(0);
  const [breakId, setBreakId] = useState(0);
  const [returnMessage, setReturnMessage] = useState("");
  const remainingRef = useRef(remaining);
  const callback = useRef(onSessionMinutes);
  const lastTick = useRef(0);
  const resumeAfterLock = useRef(false);
  useEffect(() => {
    callback.current = onSessionMinutes;
  }, [onSessionMinutes]);

  // وقفة الصلاة: نوقف المؤقت مؤقتًا ونكمله بعد ما الموقع يتفتح.
  useEffect(() => {
    if (locked) {
      if (running) {
        resumeAfterLock.current = true;
        setRunning(false);
      }
    } else if (resumeAfterLock.current) {
      resumeAfterLock.current = false;
      setRunning(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);

  useEffect(() => {
    if (!returnMessage) return;
    const timeout = window.setTimeout(() => setReturnMessage(""), 10_000);
    return () => window.clearTimeout(timeout);
  }, [returnMessage]);

  useEffect(() => {
    if (!running) return;
    lastTick.current = Date.now();
    const tick = () => {
      const now = Date.now();
      const elapsed = Math.min(remainingRef.current, Math.max(0, (now - lastTick.current) / 1000));
      lastTick.current = now;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      setRemaining(remainingRef.current);
      if (phase === "study" && elapsed > 0) callback.current(elapsed / 60);
      if (remainingRef.current <= 0) {
        setRunning(false);
        setRinging(true);
        if (phase === "study") setSessions((value) => value + 1);
      }
    };
    const interval = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(interval);
      tick();
    };
  }, [running, phase]);

  useEffect(() => {
    if (!ringing) return;
    return startAlarm(phase);
  }, [ringing, phase]);
  const setTime = (seconds: number) => {
    remainingRef.current = seconds;
    setRemaining(seconds);
  };
  const reset = () => {
    setRunning(false);
    setRinging(false);
    setPhase("study");
    setActivity(null);
    setTime(study * 60);
  };

  const todayQuota = (): BreakQuota => {
    const draft: AppData = { ...data };
    if (data.breakQuota) draft.breakQuota = { ...data.breakQuota };
    ensureDay(draft);
    return draft.breakQuota ?? EMPTY_QUOTA;
  };

  // بداية الراحة: نشاط عشوائي من الرصيد المتبقي، ونخصم مدة الراحة منه.
  const startBreak = () => {
    const quota = todayQuota();
    const picked = pickActivity(quota);
    const minutes = picked ? Math.min(rest, remainingQuota(quota)[picked]) : 0;
    if (picked)
      mutate((draft) => {
        ensureDay(draft);
        deductQuota(draft.breakQuota!, picked, minutes);
      });
    setActivity(picked);
    setActivityMinutes(minutes);
    setBreakId((value) => value + 1);
    setReturnMessage("");
  };

  // «بدّل نشاطي»: نرجّع وقت النشاط الملغي ونخصم من النشاط الجديد.
  const swapActivity = () => {
    if (!activity) return;
    const quota = todayQuota();
    const next = pickActivity(quota, activity);
    if (!next) return;
    const minutes = Math.min(rest, remainingQuota(quota)[next]);
    const previous = activity;
    const refunded = activityMinutes;
    mutate((draft) => {
      ensureDay(draft);
      refundQuota(draft.breakQuota!, previous, refunded);
      deductQuota(draft.breakQuota!, next, minutes);
    });
    setActivity(next);
    setActivityMinutes(minutes);
  };

  const acknowledge = () => {
    setRinging(false);
    const next = phase === "study" ? "break" : "study";
    setPhase(next);
    setTime((next === "study" ? study : rest) * 60);
    setRunning(true);
    if (next === "break") startBreak();
    else {
      setActivity(null);
      setReturnMessage(FOCUS_MESSAGES[Math.floor(Math.random() * FOCUS_MESSAGES.length)]!);
    }
  };

  const handleDhikr = (kind: "istighfar" | "salah") => {
    mutate((draft) => {
      recordDhikr(draft, kind);
    });
  };

  const handleFavorite = (card: InfoCard) => {
    mutate((draft) => {
      draft.favoriteCards ||= [];
      if (draft.favoriteCards.some((entry) => entry.id === card.id)) return;
      draft.favoriteCards.push({ id: card.id, text: card.text, category: card.category, at: Date.now() });
      addHumanPoint(draft, "cards");
    });
  };

  const handleCardShown = (id: string) => {
    mutate((draft) => {
      const used = new Set(draft.usedCardIds ?? []);
      used.add(id);
      draft.usedCardIds = used.size >= 100 ? [id] : [...used];
    });
  };

  const canSwap = activity !== null && pickActivity(data.breakQuota ?? EMPTY_QUOTA, activity) !== null;
  const focusing = phase === "study" && (running || ringing);

  const total = (phase === "study" ? study : rest) * 60;
  const seconds = Math.ceil(remaining);
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const showSettings = phase === "study" && !running && !ringing;

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-up">
      <h2 className="font-display text-2xl font-bold">
        {phase === "break" ? "وقت الراحة" : focusing ? "وضع التركيز" : "مؤقت التركيز"}
      </h2>
      {returnMessage && phase === "study" && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-brand-400/30 bg-brand-500/10 p-4 animate-pop-in"
        >
          <p className="flex-1 font-bold leading-7 text-brand-300">{returnMessage}</p>
          <button
            onClick={() => setReturnMessage("")}
            className="btn-ghost h-8 w-8 p-0"
            aria-label="إغلاق الرسالة"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {showSettings && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <label className="text-sm text-ink-muted">
              المذاكرة بالدقائق
              <input
                aria-label="وقت المذاكرة بالدقائق"
                type="number"
                min="1"
                step="1"
                value={study}
                className="input-field mt-2"
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (validTimerMinutes(value)) {
                    setStudy(value);
                    setTime(value * 60);
                  }
                }}
              />
            </label>
            <label className="text-sm text-ink-muted">
              الراحة بالدقائق
              <input
                aria-label="وقت الراحة بالدقائق"
                type="number"
                min="1"
                step="1"
                value={rest}
                className="input-field mt-2"
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (validTimerMinutes(value)) setRest(value);
                }}
              />
            </label>
          </div>
          <Button
            variant="outline"
            className="btn-ghost h-auto"
            onClick={() => {
              setStudy(50);
              setRest(10);
              setPhase("study");
              setTime(3000);
            }}
          >
            50 / 10
          </Button>
        </>
      )}
      {phase === "study" && (
        <section className="border-y border-night-700 py-8 text-center">
          <h3 className="mb-6 flex justify-center gap-2 font-bold text-brand-300">
            <Brain />
            {focusing ? "وقت المذاكرة" : "وقت المذاكرة — التركيز"}
          </h3>
          <p className="text-6xl font-bold tabular-nums" dir="ltr">
            {clock}
          </p>
          <progress
            className="mt-6 w-full h-2 accent-brand-400"
            value={total - remaining}
            max={total}
            aria-label="تقدم جلسة التركيز"
          />
          <p className="mt-3 text-sm text-ink-soft">{sessions} جلسة مكتملة</p>
          {ringing ? (
            <div role="alert" className="mt-6">
              <p className="font-bold mb-4">عاش يا بطل! خلصت جلسة التركيز 🔔</p>
              <Button onClick={acknowledge} className="btn-primary h-auto whitespace-normal">
                <BellOff />
                إيقاف المنبه / بدء الراحة 🔕
              </Button>
            </div>
          ) : (
            <div className="mt-6 flex justify-center gap-3">
              <Button
                className="btn-primary h-auto"
                onClick={() => {
                  unlockAudio();
                  setRunning(!running);
                }}
              >
                {running ? <Pause /> : <Play />}
                {running ? "إيقاف مؤقت" : "ابدأ"}
              </Button>
              <Button
                variant="outline"
                className="btn-ghost h-auto"
                onClick={reset}
                aria-label="إعادة تعيين"
              >
                <RotateCcw />
              </Button>
            </div>
          )}
        </section>
      )}
      {phase === "break" &&
        (ringing ? (
          <section role="alert" className="border-y border-night-700 py-8 text-center">
            <p className="font-bold mb-4">الراحة خلصت، مستعدين؟ 🔔</p>
            <Button onClick={acknowledge} className="btn-primary h-auto whitespace-normal">
              <BellOff />
              يلا نرجع للمذاكرة 🔕
            </Button>
          </section>
        ) : (
          <>
            <section className="flex items-center gap-4 rounded-2xl border border-night-700 bg-night-900/60 px-5 py-3">
              <p className="flex-1 text-sm text-ink-muted">
                باقي على الرجوع للمذاكرة{" "}
                <span className="font-bold tabular-nums text-ink-strong" dir="ltr">
                  {clock}
                </span>
              </p>
              <Button
                variant="outline"
                className="btn-ghost h-auto"
                onClick={() => setRunning(!running)}
                aria-label={running ? "إيقاف مؤقت للراحة" : "استكمال الراحة"}
              >
                {running ? <Pause /> : <Play />}
              </Button>
              <Button variant="outline" className="btn-ghost h-auto" onClick={reset} aria-label="إنهاء الراحة وإعادة تعيين">
                <RotateCcw />
              </Button>
            </section>
            <BreakScreen
              key={breakId}
              data={data}
              activity={activity}
              minutes={activityMinutes}
              canSwap={canSwap}
              onSwap={swapActivity}
              onDhikr={handleDhikr}
              onFavorite={handleFavorite}
              onCardShown={handleCardShown}
            />
          </>
        ))}
    </div>
  );
}

export { ACTIVITY_LABELS };
