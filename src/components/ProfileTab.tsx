import type { Profile, Stats } from '../lib/types';
import { avg } from './Sidebar';
import { Clock, CheckCircle2, Target, Flame, Trophy, BookOpen } from 'lucide-react';

interface Props {
  profile: Profile;
  stats: Stats;
  doneCount: number;
  totalLessons: number;
  mistakeCount: number;
}

export default function ProfileTab({ profile, stats, doneCount, totalLessons, mistakeCount }: Props) {
  const overall = totalLessons ? Math.min(100, Math.round((doneCount / totalLessons) * 100)) : 0;
  const quizAvg = avg(stats.quizScores);
  const best = stats.quizScores.length ? Math.max(...stats.quizScores) : 0;

  const cards = [
    { icon: Clock, label: 'ساعات المذاكرة', value: `${(stats.studyMinutes / 60).toFixed(1)}`, unit: 'ساعة', color: 'text-sky-400 bg-sky-500/10' },
    { icon: CheckCircle2, label: 'الدروس المنجزة', value: `${doneCount}`, unit: `من ${totalLessons}`, color: 'text-emerald-400 bg-emerald-500/10' },
    { icon: Target, label: 'متوسط الاختبارات', value: stats.quizScores.length ? `${quizAvg}%` : '—', unit: stats.quizScores.length ? `${stats.quizScores.length} اختبار` : 'ابدأ الآن', color: 'text-amber-400 bg-amber-500/10' },
    { icon: Trophy, label: 'أفضل درجة', value: best ? `${best}%` : '—', unit: 'هدفك 100%', color: 'text-rose-400 bg-rose-500/10' },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="card p-6 md:p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-3xl overflow-hidden bg-night-800 border-2 border-emerald-500/30 flex items-center justify-center text-5xl shrink-0 shadow-lg shadow-emerald-900/30">
          {profile.avatar.startsWith('data:') ? (
            <img src={profile.avatar} alt="" className="w-full h-full object-cover" />
          ) : (
            profile.avatar
          )}
        </div>
        <div className="text-center sm:text-right flex-1">
          <h2 className="text-2xl md:text-3xl font-black mb-1">{profile.name}</h2>
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-full px-4 py-1 text-sm font-bold">
            <BookOpen className="w-4 h-4" /> شعبة {profile.subTrack}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400" /> التقدم العام
          </h3>
          <span className="text-2xl font-black text-emerald-400">{overall}%</span>
        </div>
        <div className="h-4 rounded-full bg-night-800 overflow-hidden border border-night-700">
          <div
            className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-teal-400 transition-all duration-700"
            style={{ width: `${overall}%` }}
          />
        </div>
        <p className="text-slate-400 text-sm mt-3">
          {overall >= 80
            ? 'ممتاز! أنت في أفضل مستوياتك — حافظ على الوتيرة.'
            : overall >= 40
            ? 'بداية قوية، أكمل الدروس لترتفع نسبتك.'
            : 'ابدأ بإنهاء أول درس اليوم وستجد الباقي أسهل.'}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ icon: Icon, label, value, unit, color }) => (
          <div key={label} className="card p-5 hover:-translate-y-0.5 transition-transform duration-200">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black">{value}</div>
            <div className="text-slate-400 text-xs mt-1">{label} <span className="text-slate-500">· {unit}</span></div>
          </div>
        ))}
      </div>

      {mistakeCount > 0 && (
        <div className="card p-5 border-amber-500/30 bg-amber-500/5">
          <p className="text-amber-300 text-sm font-bold">
            لديك {mistakeCount} خطأ في بنك الأخطاء — راجعها من قسم «أخطائي» لترفع متوسطك.
          </p>
        </div>
      )}
    </div>
  );
}
