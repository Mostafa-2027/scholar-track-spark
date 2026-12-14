import type { Profile, Stats } from '../lib/types';
import type { ReactNode } from 'react';
import {
  Heart, User, BookOpen, AlertTriangle, Timer, LogOut, Clock, CheckCircle2, Target,
} from 'lucide-react';

export type Tab = 'profile' | 'lessons' | 'mistakes' | 'timer';

interface Props {
  profile: Profile;
  stats: Stats;
  tab: Tab;
  onTab: (t: Tab) => void;
  onDonate: () => void;
  onLogout: () => void;
}

const avg = (scores: number[]) =>
  scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

export default function Sidebar({ profile, stats, tab, onTab, onDonate, onLogout }: Props) {
  const items: { id: Tab; label: string; icon: typeof User }[] = [
    { id: 'profile', label: 'حسابي', icon: User },
    { id: 'lessons', label: 'دروسي', icon: BookOpen },
    { id: 'mistakes', label: 'أخطائي', icon: AlertTriangle },
    { id: 'timer', label: 'المؤقت', icon: Timer },
  ];

  return (
    <aside className="w-full lg:w-72 shrink-0 flex flex-col gap-4">
      <button
        onClick={onDonate}
        className="group relative overflow-hidden rounded-2xl bg-gradient-to-l from-rose-600 to-rose-500 p-4 text-right shadow-lg shadow-rose-900/40 hover:shadow-rose-500/30 transition-all duration-300 hover:-translate-y-0.5 active:scale-[.98]"
      >
        <div className="flex items-center gap-3">
          <Heart className="w-8 h-8 text-white fill-white group-hover:scale-110 transition-transform" />
          <div>
            <div className="font-black text-white">ادعم المنصة</div>
            <div className="text-rose-100 text-xs">تبرع بسيط يصنع فرقًا كبيرًا</div>
          </div>
        </div>
      </button>

      <nav className="card p-3 flex lg:flex-col flex-row gap-1.5 overflow-x-auto">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTab(id)}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 font-bold text-sm transition-all duration-200 shrink-0 lg:shrink ${
              tab === id
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-night-800 border border-transparent'
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </button>
        ))}
      </nav>

      <div className="card p-5 hidden lg:block animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl overflow-hidden bg-night-800 flex items-center justify-center text-2xl border border-night-700 shrink-0">
            {profile.avatar.startsWith('data:') ? (
              <img src={profile.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              profile.avatar
            )}
          </div>
          <div className="min-w-0">
            <div className="font-bold truncate">{profile.name}</div>
            <div className="text-emerald-400 text-xs font-bold">{profile.subTrack}</div>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <StatRow icon={<Clock className="w-4 h-4 text-sky-400" />} label="ساعات المذاكرة" value={`${(stats.studyMinutes / 60).toFixed(1)} ساعة`} />
          <StatRow icon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />} label="دروس منجزة" value={`${stats.lessonsDone}`} />
          <StatRow icon={<Target className="w-4 h-4 text-amber-400" />} label="متوسط الاختبارات" value={stats.quizScores.length ? `${avg(stats.quizScores)}%` : '—'} />
        </div>

        <button onClick={onLogout} className="mt-5 w-full btn-ghost text-sm text-rose-300 hover:text-rose-200">
          <LogOut className="w-4 h-4" /> تسجيل الخروج
        </button>
      </div>
    </aside>
  );
}

function StatRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between bg-night-800/50 rounded-lg px-3 py-2">
      <span className="flex items-center gap-2 text-slate-400 text-xs">{icon} {label}</span>
      <span className="font-bold text-slate-200">{value}</span>
    </div>
  );
}

export { avg };
