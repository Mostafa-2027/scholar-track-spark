// @ts-nocheck -- imported from Bolt; written without strict index checks
import { useRef, useState } from 'react';
import type { SubTrack } from '../lib/types';
import { Camera, Sparkles } from 'lucide-react';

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

  const pickFile = (f: File | null) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      // Downscale to keep LocalStorage small
      const im = new Image();
      im.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 160;
        canvas.width = size;
        canvas.height = size;
        const c = canvas.getContext('2d');
        if (c) {
          const min = Math.min(im.width, im.height);
          c.drawImage(im, (im.width - min) / 2, (im.height - min) / 2, min, min, 0, 0, size, size);
          setImg(canvas.toDataURL('image/jpeg', 0.8));
        }
      };
      im.src = src;
    };
    reader.readAsDataURL(f);
  };

  const submit = () => {
    const n = name.trim();
    if (!n) return;
    onDone(n, img || emoji);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-night-950 via-night-900 to-night-950">
      <div className="card w-full max-w-xl p-8 animate-fade-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/15 mb-4">
            <Sparkles className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl md:text-3xl font-black mb-2">أهلًا بك في ثانوية</h1>
          <p className="text-slate-400">أنشئ بروفايلك لتبدأ رحلتك — شعبتك: {subTrack}</p>
        </div>

        <label className="block text-sm font-bold text-slate-300 mb-2">الاسم المميز</label>
        <input
          className="input-field mb-6"
          placeholder="مثال: عبدالله المتميز"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          maxLength={30}
        />

        <label className="block text-sm font-bold text-slate-300 mb-3">الصورة الرمزية</label>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-night-800 border-2 border-night-700 flex items-center justify-center text-4xl shrink-0">
            {img ? <img src={img} alt="" className="w-full h-full object-cover" /> : emoji}
          </div>
          <button onClick={() => fileRef.current?.click()} className="btn-ghost text-sm">
            <Camera className="w-4 h-4" /> ارفع صورتك
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="grid grid-cols-6 gap-2 mb-8">
          {EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => {
                setEmoji(e);
                setImg(null);
              }}
              className={`aspect-square rounded-xl text-2xl flex items-center justify-center transition-all duration-150 border ${
                !img && emoji === e
                  ? 'border-emerald-500 bg-emerald-500/10 scale-105'
                  : 'border-night-700 bg-night-800/60 hover:bg-night-700/60'
              }`}
            >
              {e}
            </button>
          ))}
        </div>

        <button onClick={submit} disabled={!name.trim()} className="btn-primary w-full text-lg">
          ابدأ رحلتك
        </button>
      </div>
    </div>
  );
}
