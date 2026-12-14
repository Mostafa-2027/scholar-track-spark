import { useRef, useState } from 'react';
import type { SubTrack } from '../lib/types';
import { ArrowLeft, Camera, Sigma, Sparkles, Target, Zap } from 'lucide-react';

interface Props {
  onDone: (name: string, avatar: string) => void;
  subTrack: SubTrack;
}

const EMOJIS = ['🦅', '🚀', '🧠', '⚡', '🌟', '🐺', '🦁', '🦊', '🐼', '🦉', '🎯', '💎'];

export default function ProfileSetup({ onDone, subTrack }: Props) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [img, setImg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pickFile = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 160;
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        if (context) {
          const min = Math.min(image.width, image.height);
          context.drawImage(image, (image.width - min) / 2, (image.height - min) / 2, min, min, 0, 0, size, size);
          setImg(canvas.toDataURL('image/jpeg', 0.7));
        }
      };
      image.src = src;
    };
    reader.readAsDataURL(file);
  };

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed) onDone(trimmed, img || emoji || '🦅');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-night-950 px-4 py-10 text-ink-strong sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="absolute -bottom-40 left-0 h-[30rem] w-[30rem] rounded-full bg-cyan-glow/10 blur-3xl" />
        <span className="absolute right-[8%] top-[18%] font-display text-8xl font-bold text-brand-400/5">∑</span>
        <span className="absolute bottom-[10%] left-[8%] font-display text-9xl font-bold text-cyan-glow/5">π</span>
        <span className="absolute left-[38%] top-[6%] font-display text-7xl font-bold text-brand-400/5">∞</span>
      </div>

      <main className="relative mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
        <section className="text-center lg:text-right">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-4 py-2 text-xs font-bold text-brand-300 backdrop-blur-md">
            <Sparkles className="h-4 w-4" /> منصة دفعة 2027 · {subTrack}
          </div>
          <div className="mb-5 flex justify-center lg:justify-start">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-400/30 bg-brand-500/10 shadow-2xl shadow-brand-500/10">
              <Sigma className="h-8 w-8 text-brand-300" />
            </div>
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.35] tracking-tight sm:text-5xl lg:text-6xl">
            مصطفى <span className="text-gradient-brand">الجوكر</span>
          </h1>
          <p className="mt-5 text-xl font-bold text-ink-muted sm:text-2xl">English بطريقة تفهمها، مش تحفظها.</p>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-8 text-ink-soft lg:mx-0">
            شرح ذكي لأي نص، قواعد الأزمنة في مكان واحد، واختبارات بتتعلم من أخطائك وترجعها لك بأفكار جديدة.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <span className="rounded-xl border border-night-700/70 bg-night-900/50 px-4 py-2 text-xs font-bold text-ink-muted backdrop-blur-md"><Zap className="ml-1 inline h-4 w-4 text-brand-300" /> توليد بالذكاء الاصطناعي</span>
            <span className="rounded-xl border border-night-700/70 bg-night-900/50 px-4 py-2 text-xs font-bold text-ink-muted backdrop-blur-md"><Target className="ml-1 inline h-4 w-4 text-cyan-glow" /> اختبارات 5 · 10 · 15</span>
          </div>
        </section>

        <section className="glass-card p-6 sm:p-8">
          <div className="mb-7">
            <p className="mb-2 text-sm font-bold text-brand-300">يلا بينا يا بطل 🦅</p>
            <h2 className="font-display text-2xl font-bold">اعمل بروفايلك وابدأ</h2>
            <p className="mt-2 text-sm leading-6 text-ink-soft">اسمك وصورتك بيتحفظوا على جهازك فقط.</p>
          </div>

          <label htmlFor="student-name" className="mb-2 block text-sm font-bold text-ink-muted">اسمك المميز</label>
          <input
            id="student-name"
            className="input-field mb-6 h-13 rounded-2xl"
            placeholder="مثال: مصطفى المتميز"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && submit()}
            maxLength={30}
            autoComplete="name"
          />

          <label className="mb-3 block text-sm font-bold text-ink-muted">الصورة الرمزية</label>
          <div className="mb-5 flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-brand-400/25 bg-night-800 text-4xl">
              {img ? <img src={img} alt="صورتك الرمزية" className="h-full w-full object-cover" /> : emoji}
            </div>
            <button onClick={() => fileRef.current?.click()} className="btn-ghost rounded-xl text-sm">
              <Camera className="h-4 w-4" /> ارفع صورتك
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(event) => pickFile(event.target.files?.[0] ?? null)} />
          </div>

          <div className="mb-7 grid grid-cols-6 gap-2" aria-label="اختر صورة رمزية">
            {EMOJIS.map((item) => (
              <button
                key={item}
                onClick={() => { setEmoji(item); setImg(null); }}
                aria-label={`اختيار ${item}`}
                aria-pressed={!img && emoji === item}
                className={`flex aspect-square items-center justify-center rounded-xl border text-2xl transition-all duration-150 ${!img && emoji === item ? 'scale-105 border-brand-400 bg-brand-500/15' : 'border-night-700 bg-night-800/60 hover:bg-night-700/60'}`}
              >
                {item}
              </button>
            ))}
          </div>

          <button onClick={submit} disabled={!name.trim()} className="btn-primary h-12 w-full rounded-xl bg-brand-400 text-base text-night-950 hover:bg-brand-300">
            ابدأ رحلتك <ArrowLeft className="h-5 w-5" />
          </button>
        </section>
      </main>
    </div>
  );
}
