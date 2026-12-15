import { useEffect, useRef, useState } from "react";
import { Moon } from "lucide-react";
import { Button } from "./ui/button";

// م٤: وقفة الصلاة الإجبارية — شاشة هادئة تغلق كل شيء عند دخول وقت الصلاة لمدة 15 دقيقة.
export default function PrayerLock({
  prayerName,
  endsAt,
  onDone,
}: {
  prayerName: string;
  endsAt: number;
  onDone: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    buttonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearInterval(interval);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const clock = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-gradient-to-b from-emerald-950 via-night-950 to-night-950 p-6 text-center"
      role="dialog"
      aria-modal="true"
      aria-label={`وقت صلاة ${prayerName}`}
    >
      <Moon className="h-16 w-16 text-emerald-300/80" aria-hidden="true" />
      <div>
        <h2 className="font-display text-3xl font-black text-emerald-200">صلِّ وارجع تاني ❤️</h2>
        <p className="mt-4 text-lg leading-8 text-emerald-100/80">
          حان الآن وقت صلاة {prayerName}. المؤقت متوقف، والموقع مقفول مؤقتًا.
        </p>
        <p className="mt-3 text-sm text-emerald-100/60">
          الموقع هيفتح تلقائيًا بعد{" "}
          <span className="font-bold tabular-nums" dir="ltr">
            {clock}
          </span>
        </p>
      </div>
      <Button ref={buttonRef} className="btn-primary h-auto text-base" onClick={onDone}>
        صليت، الحمد لله 🤲
      </Button>
    </div>
  );
}
