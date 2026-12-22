import { useEffect, useRef, useState } from "react";
import { Brain, Coffee, Pause, Play, RotateCcw, BellOff } from "lucide-react";
import { startAlarm, unlockAudio, validTimerMinutes } from "../lib/sound";
import { Button } from "./ui/button";
import BreakScreen from "./BreakScreen";
import type { AppData, BreakQuota } from "../lib/types";
import {
  ACTIVITY_LABELS,
  addHumanPoint,
  deductQuota,
  pickActivity,
  recordDhikr,
  touchActivity,
  type BreakActivity,
} from "../lib/wellbeing";
import type { InfoCard } from "../lib/info-cards";
const FOCUS_MESSAGES = [
  "يلا يا بطل مستقبلك مستنيك 🦅",
  "عاشت الفكرة، كمل بنفس الحماس 💪",
  "كل دقيقة تركيز قرّبك لحلمك 🚀",
  "النجاح جمع أشياء صغيرة عملتها كل يوم ✨",
];

interface Props {
  data: AppData;
  mutate: (fn: (draft: AppData) => void) => void;
  onSessionMinutes: (minutes: number) => void;
  onFavoriteCard: (card: InfoCard) => void;
  onHumanPoint?: () => void;
}

export default function TimerTab({
  data,
  mutate,
  onSessionMinutes,
  onFavoriteCard,
  onHumanPoint,
}: Props) {
  const [study, setStudy] = useState(data.accountPreferences?.studyMinutes ?? 50);
  const [rest, setRest] = useState(data.accountPreferences?.restMinutes ?? 10);
  const [phase, setPhase] = useState<"study" | "break">("study");
  const [remaining, setRemaining] = useState((data.accountPreferences?.studyMinutes ?? 50) * 60);
  const [running, setRunning] = useState(false);
  const [ringing, setRinging] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [activity, setActivity] = useState<BreakActivity | null>(null);
  const [focusMessage, setFocusMessage] = useState(FOCUS_MESSAGES[0]!);
  const remainingRef = useRef(remaining);
  const callback = useRef(onSessionMinutes);
  const mutateRef = useRef(mutate);
  const lastTick = useRef(0);
  const onFavoriteRef = useRef(onFavoriteCard);
  useEffect(() => {
    callback.current = onSessionMinutes;
  }, [onSessionMinutes]);
  useEffect(() => {
    mutateRef.current = mutate;
  }, [mutate]);
  useEffect(() => {
    onFavoriteRef.current = onFavoriteCard;
  }, [onFavoriteCard]);

  useEffect(() => {
    if (running || ringing) return;
    const studyDefault = data.accountPreferences?.studyMinutes ?? 50;
    const restDefault = data.accountPreferences?.restMinutes ?? 10;
    setStudy(studyDefault);
    setRest(restDefault);
    const seconds = (phase === "study" ? studyDefault : restDefault) * 60;
    remainingRef.current = seconds;
    setRemaining(seconds);
  }, [data.accountPreferences?.studyMinutes, data.accountPreferences?.restMinutes]);

  // Choose the break activity when a study session ends: random pick from remaining daily quota.
  const chooseActivity = (quota: BreakQuota): BreakActivity | null => {
    const picked = pickActivity(quota);
    setActivity(picked);
    return picked;
  };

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
    setTime(study * 60);
  };

  const acknowledge = () => {
    setRinging(false);
    const next = phase === "study" ? "break" : "study";
    setPhase(next);
    setTime((next === "study" ? study : rest) * 60);
    setRunning(true);
    if (next === "break") {
      mutate((draft) => {
        draft.breakQuota ||= {
          dayKey: new Date().toISOString().slice(0, 10),
          quranMinutes: 0,
          sportMinutes: 0,
          funMinutes: 0,
        };
        const picked = pickActivity(draft.breakQuota);
        setActivity(picked);
      });
    } else {
      setActivity(null);
      setFocusMessage(FOCUS_MESSAGES[Math.floor(Math.random() * FOCUS_MESSAGES.length)]!);
    }
  };

  // When the break timer naturally ends, deduct its minutes from the quota of the chosen activity.
  const finishBreak = () => {
    if (activity) {
      mutate((draft) => {
        if (draft.breakQuota) deductQuota(draft.breakQuota, activity, Math.ceil(rest));
      });
    }
    setRinging(false);
    setPhase("study");
    setTime(study * 60);
    setRunning(true);
    setActivity(null);
    setFocusMessage(FOCUS_MESSAGES[Math.floor(Math.random() * FOCUS_MESSAGES.length)]!);
  };

  const changeActivity = (next: BreakActivity) => {
    setActivity(next);
  };

  const handleDhikr = (kind: "istighfar" | "salah") => {
    mutate((draft) => {
      recordDhikr(draft, kind);
    });
    touchActivity(data);
  };

  const total = (phase === "study" ? study : rest) * 60;
  const seconds = Math.ceil(remaining);
  const quota = data.breakQuota ?? {
    dayKey: new Date().toISOString().slice(0, 10),
    quranMinutes: 0,
    sportMinutes: 0,
    funMinutes: 0,
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-up">
      <h2 className="font-display text-2xl font-bold">مؤقت التركيز</h2>
      <div className="grid grid-cols-2 gap-4">
        <label className="text-sm text-ink-muted">
          المذاكرة بالدقائق
          <input
            aria-label="وقت المذاكرة بالدقائق"
            type="number"
            min="1"
            step="1"
            value={study}
            disabled={running || ringing}
            className="input-field mt-2"
            onChange={(event) => {
              const value = Number(event.target.value);
              if (validTimerMinutes(value)) {
                setStudy(value);
                if (phase === "study") setTime(value * 60);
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
            disabled={running || ringing}
            className="input-field mt-2"
            onChange={(event) => {
              const value = Number(event.target.value);
              if (validTimerMinutes(value)) {
                setRest(value);
                if (phase === "break") setTime(value * 60);
              }
            }}
          />
        </label>
      </div>
      <Button
        variant="outline"
        className="btn-ghost h-auto"
        disabled={running || ringing}
        onClick={() => {
          setStudy(50);
          setRest(10);
          setPhase("study");
          setTime(3000);
        }}
      >
        50 / 10
      </Button>
      {phase === "study" && (
        <section className="border-y border-night-700 py-8 text-center">
          <h3 className="mb-6 flex justify-center gap-2 font-bold text-brand-300">
            <Brain />
            {running || ringing ? "وقت المذاكرة" : "وقت المذاكرة — التركيز"}
          </h3>
          <p className="text-6xl font-bold tabular-nums" dir="ltr">
            {String(Math.floor(seconds / 60)).padStart(2, "0")}:
            {String(seconds % 60).padStart(2, "0")}
          </p>
          <progress
            className="mt-6 w-full h-2 accent-brand-400"
            value={total - remaining}
            max={total}
            aria-label="تقدم جلسة التركيز"
          />
          <p className="mt-3 text-sm text-ink-soft">{sessions} جلسة مكتملة</p>
          {running && <p className="mt-2 text-xs text-ink-soft">{focusMessage}</p>}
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
            <Button onClick={finishBreak} className="btn-primary h-auto whitespace-normal">
              <BellOff />
              يلا نرجع للمذاكرة 🔕
            </Button>
          </section>
        ) : (
          <BreakScreen
            data={data}
            activity={activity}
            onChangeActivity={changeActivity}
            onDhikr={handleDhikr}
            onFavorite={(card) => {
              mutate((draft) => {
                draft.favoriteCards ||= [];
                if (draft.favoriteCards.some((entry) => entry.id === card.id)) return;
                draft.favoriteCards.push({
                  id: card.id,
                  text: card.text,
                  category: card.category,
                  at: Date.now(),
                });
                addHumanPoint(draft);
              });
              onHumanPoint?.();
            }}
            onFavoritePoint={onHumanPoint}
            humanScore={data.humanScore ?? 0}
          />
        ))}
    </div>
  );
}

export { ACTIVITY_LABELS };
