import type { Profile, Stats } from "../lib/types";
import type { ReactNode } from "react";
import {
  Heart,
  User,
  BookOpen,
  AlertTriangle,
  Timer,
  LogOut,
  Clock,
  CheckCircle2,
  Target,
  Lightbulb,
  Award,
  ListTodo,
} from "lucide-react";

export type Tab =
  "profile" | "subjects" | "mistakes" | "ideas" | "timer" | "tasks" | "achievements";

interface Props {
  compact?: boolean;
  profile: Profile;
  stats: Stats;
  tab: Tab;
  onTab: (tab: Tab) => void;
  onDonate: () => void;
  onLogout: () => void;
  ideaCount: number;
}

export const avg = (scores: number[]) =>
  scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

export default function Sidebar({
  compact = false,
  profile,
  stats,
  tab,
  onTab,
  onDonate,
  onLogout,
  ideaCount,
}: Props) {
  const items: { id: Tab; label: string; icon: typeof User }[] = [
    { id: "profile", label: "حسابي", icon: User },
    { id: "subjects", label: "موادي", icon: BookOpen },
    { id: "tasks", label: "مهامي ومراكماتي", icon: ListTodo },
    { id: "mistakes", label: "أخطائي", icon: AlertTriangle },
    { id: "ideas", label: "أفكاري 💡", icon: Lightbulb },
    { id: "achievements", label: "إنجازاتي 🏅", icon: Award },
    { id: "timer", label: "المؤقت", icon: Timer },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-72">
      {!compact && <button
        onClick={onDonate}
        className="group relative overflow-hidden rounded-2xl border border-destructive/30 bg-destructive/15 p-4 text-right shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-destructive/20"
      >
        <div className="flex items-center gap-3">
          <Heart className="h-8 w-8 fill-destructive text-destructive transition-transform group-hover:scale-110" />
          <div>
            <div className="font-black text-ink-strong">ادعم المنصة</div>
            <div className="text-xs text-ink-muted">تبرع بسيط بيصنع فرقًا كبيرًا</div>
          </div>
        </div>
      </button>}

      <nav
        className="card flex flex-row gap-1.5 overflow-x-auto p-3 lg:flex-col"
        aria-label="القائمة الرئيسية"
      >
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTab(id)}
            className={`flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-sm font-bold transition-all lg:shrink ${tab === id ? "border-brand-400/30 bg-brand-500/15 text-brand-300" : "border-transparent text-ink-soft hover:bg-night-800 hover:text-ink-strong"}`}
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
            {id === "ideas" && ideaCount > 0 && (
              <span className="mr-auto rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] text-brand-300">
                {ideaCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      {!compact && <div className="card hidden p-5 animate-fade-in lg:block">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-brand-400/25 bg-night-800 text-2xl">
            {profile.avatar.startsWith("data:") ? (
              <img src={profile.avatar} alt="صورتك" className="h-full w-full object-cover" />
            ) : (
              profile.avatar
            )}
          </div>
          <div className="min-w-0">
            <div className="truncate font-bold text-ink-strong">{profile.name}</div>
            <div className="text-xs font-bold text-brand-300">{profile.subTrack} · 2027</div>
          </div>
        </div>
        <div className="space-y-2.5 text-sm">
          <StatRow
            icon={<Clock className="h-4 w-4 text-cyan-glow" />}
            label="ساعات المذاكرة"
            value={`${(stats.studyMinutes / 60).toFixed(1)} ساعة`}
          />
          <StatRow
            icon={<CheckCircle2 className="h-4 w-4 text-brand-300" />}
            label="أجزاء متقنة"
            value={`${stats.lessonsDone}`}
          />
          <StatRow
            icon={<Target className="h-4 w-4 text-brand-300" />}
            label="متوسط الاختبارات"
            value={stats.quizScores.length ? `${avg(stats.quizScores)}%` : "—"}
          />
        </div>
        <button onClick={onLogout} className="btn-ghost mt-5 w-full text-sm text-destructive">
          <LogOut className="h-4 w-4" /> تسجيل الخروج
        </button>
      </div>}
    </aside>
  );
}

function StatRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-night-800/50 px-3 py-2">
      <span className="flex items-center gap-2 text-xs text-ink-soft">
        {icon}
        {label}
      </span>
      <span className="font-bold text-ink-muted">{value}</span>
    </div>
  );
}
