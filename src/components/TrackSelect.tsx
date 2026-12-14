import { useState } from 'react';
import type { SubTrack, Track } from '../lib/types';
import { Atom, FlaskConical, BookOpen, ArrowLeft, ChevronLeft } from 'lucide-react';

interface Props {
  onDone: (t: Track, s: SubTrack) => void;
}

export default function TrackSelect({ onDone }: Props) {
  const [track, setTrack] = useState<Track | null>(null);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-night-950 via-night-900 to-night-950">
      <div className="w-full max-w-2xl animate-fade-up">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-black mb-3">أنا طالب للصف الثالث الثانوي</h1>
          <p className="text-slate-400 text-lg">اختر شعبتك لنجهّز منهجك بالكامل</p>
        </div>

        {!track ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <button
              onClick={() => setTrack('علمي')}
              className="card group p-8 text-center hover:border-emerald-500/60 hover:-translate-y-1 transition-all duration-300"
            >
              <FlaskConical className="w-14 h-14 mx-auto mb-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <div className="text-2xl font-bold mb-2">علمي</div>
              <p className="text-slate-400 text-sm">علوم أو رياضة</p>
            </button>
            <button
              onClick={() => onDone('أدبي', 'أدبي')}
              className="card group p-8 text-center hover:border-amber-500/60 hover:-translate-y-1 transition-all duration-300"
            >
              <BookOpen className="w-14 h-14 mx-auto mb-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <div className="text-2xl font-bold mb-2">أدبي</div>
              <p className="text-slate-400 text-sm">اعتماد الشعبة مباشرة</p>
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            <button
              onClick={() => setTrack(null)}
              className="btn-ghost mb-5 text-sm"
            >
              <ChevronLeft className="w-4 h-4" /> رجوع
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <button
                onClick={() => onDone('علمي', 'علمي علوم')}
                className="card group p-8 text-center hover:border-emerald-500/60 hover:-translate-y-1 transition-all duration-300"
              >
                <Atom className="w-12 h-12 mx-auto mb-4 text-sky-400 group-hover:scale-110 transition-transform" />
                <div className="text-xl font-bold mb-2">علمي علوم</div>
                <p className="text-slate-400 text-sm">أحياء وجيولوجيا وفيزياء وكيمياء</p>
              </button>
              <button
                onClick={() => onDone('علمي', 'علمي رياضة')}
                className="card group p-8 text-center hover:border-violet-300/60 hover:-translate-y-1 transition-all duration-300"
              >
                <Atom className="w-12 h-12 mx-auto mb-4 text-cyan-300 group-hover:scale-110 transition-transform -scale-x-100" />
                <div className="text-xl font-bold mb-2">علمي رياضة</div>
                <p className="text-slate-400 text-sm">رياضيات (4 فروع) وفيزياء وكيمياء</p>
              </button>
            </div>
          </div>
        )}

        <div className="mt-10 text-center text-slate-500 text-sm flex items-center justify-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          يمكنك تعديل شعبتك لاحقًا من صفحة حسابي
        </div>
      </div>
    </div>
  );
}
