import { useEffect, useState } from "react";
import { Moon } from "lucide-react";
import { Button } from "./ui/button";

// م٤: وقفة الصلاة الإجبارية — شاشة هادئة تغلق كل شيء عند دخول وقت الصلاة.
export default function PrayerLock({
  prayerName,
  onDone,
}: {
  prayerName: string;
  onDone: () => void;
}) {
  const [visible, setVisible] = useState(true);

  // Hide screen contents if the user tabs away and returns.
  useEffect(() => {
    setVisible(true);
  }, [prayerName]);

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-gradient-to-b from-emerald-950 via-night-950 to-night-950 p-6 text-center"
      role="dialog"
      aria-modal="true"
      aria-label={`وقت صلاة ${prayerName}`}
    >
      {visible && (
        <>
          <Moon className="h-16 w-16 text-emerald-300/80" aria-hidden="true" />
          <div>
            <h2 className="font-display text-3xl font-black text-emerald-200">صلِّ وارجع تاني ❤️</h2>
            <p className="mt-4 text-lg text-emerald-100/80">
              حان الآن وقت صلاة {prayerName}. المؤقت متوقف، والموقع مقفول مؤقتًا.
            </p>
          </div>
          <Button className="btn-primary h-auto text-base" onClick={onDone}>
            صليت، الحمد لله 🤲
          </Button>
        </>
      )}
    </div>
  );
}
