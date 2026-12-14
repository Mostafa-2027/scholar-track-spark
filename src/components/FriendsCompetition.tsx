import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, RefreshCw, Trophy, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAccount } from '@/contexts/AccountContext';
import { CIRCLE_CAPACITY, competitionStart, rankCompetitors } from '@/lib/competition';
import { dayKey } from '@/lib/progress';
import AccountButtons from './AccountButtons';
import { Button } from './ui/button';

export default function FriendsCompetition() {
  const { user } = useAccount();
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [period, setPeriod] = useState<'week' | 'month' | 'mastery'>('week');
  const query = useQuery({
    queryKey: ['competition', user?.id], enabled: !!user, staleTime: 10000,
    queryFn: async () => {
      if (!user) throw new Error('سجل الدخول أولًا');
      const mine = await supabase.from('circle_members').select('circle_id').eq('user_id', user.id).maybeSingle();
      if (mine.error) throw mine.error;
      if (!mine.data) return null;
      const cid = mine.data.circle_id;
      const [circle, members] = await Promise.all([
        supabase.from('friend_circles').select('id, invite_code').eq('id', cid).single(),
        supabase.from('circle_members').select('user_id, display_name, level, lessons, ideas').eq('circle_id', cid).order('display_name').limit(CIRCLE_CAPACITY),
      ]);
      if (circle.error) throw circle.error; if (members.error) throw members.error;
      const since = [competitionStart('week'), competitionStart('month')].sort()[0] ?? dayKey();
      const days = await supabase.from('competition_days').select('user_id, day, study_minutes, attempts, correct').in('user_id', members.data.map((item) => item.user_id)).gte('day', since).lte('day', dayKey()).order('day', { ascending: false }).limit(152);
      if (days.error) throw days.error;
      return { circle: circle.data, members: members.data, days: days.data };
    },
  });
  const circleId = query.data?.circle.id;
  const memberIds = query.data?.members.map((member) => member.user_id).sort().join(',') ?? '';
  useEffect(() => {
    if (!circleId) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => { void queryClient.invalidateQueries({ queryKey: ['competition'] }); }, 300); };
    const channel = supabase.channel(`circle-${circleId}-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'circle_members', filter: `circle_id=eq.${circleId}` }, refresh)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'circle_members', filter: `circle_id=eq.${circleId}` }, refresh);
    for (const id of memberIds.split(',')) channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'competition_days', filter: `user_id=eq.${id}` }, refresh).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'competition_days', filter: `user_id=eq.${id}` }, refresh);
    let subscribed = false;
    channel.subscribe((status) => { if (status === 'SUBSCRIBED') { if (subscribed) refresh(); subscribed = true; } });
    return () => { clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [circleId, memberIds, queryClient]);
  const join = async (create: boolean) => {
    setBusy(true); setMessage('');
    try {
      const result = await supabase.rpc('join_friend_circle', create ? {} : { code: code.trim().toUpperCase() });
      if (result.error) throw result.error;
      // Refresh the safe scoreboard from the learner's private saved state.
      const saved = await supabase.from('learning_states').select('data').eq('user_id', user?.id ?? '').maybeSingle();
      if (saved.data) await supabase.rpc('save_learning_state', { payload: saved.data.data });
      await queryClient.invalidateQueries({ queryKey: ['competition'] });
    } catch (caught) { const text = caught instanceof Error ? caught.message : String((caught as { message?: string }).message); setMessage(text.includes('full') ? 'المجموعة اكتملت: الحد الأقصى 4 طلاب.' : text.includes('Already') ? 'أنت بالفعل داخل مجموعة.' : 'تعذر الانضمام. تأكد من رمز الدعوة وحاول مرة أخرى.'); }
    finally { setBusy(false); }
  };
  if (!user) return <section className="border-t border-night-700 pt-6 space-y-4"><h3 className="font-display text-xl font-bold flex gap-2"><Users />منافسة الأصدقاء الأربعة</h3><p className="text-sm text-ink-muted">سجل الدخول عشان تنافس أصحابك وتحفظ تقدمك في حسابك.</p><AccountButtons /></section>;
  const board = query.data ? rankCompetitors(query.data.members, query.data.days, period) : [];
  return <section className="border-t border-night-700 pt-6 space-y-5">
    <div className="flex justify-between gap-3"><h3 className="font-display text-xl font-bold flex gap-2"><Users />منافسسة الأصدقاء الأربعة</h3><Button variant="ghost" size="icon" aria-label="تحديث ترتيب الأصدقاء" disabled={query.isFetching} onClick={() => query.refetch()}><RefreshCw /></Button></div>
    {query.isPending ? <p role="status">بنجيب ترتيب الأصدقاء...</p> : query.isError ? <p role="alert" className="text-destructive">تعذر تحميل المنافسة. حاول تحديث الترتيب.</p> : !query.data ? <div className="space-y-4"><Button className="btn-primary h-auto" disabled={busy} onClick={() => join(true)}><Users />أنشئ مجموعة</Button><form onSubmit={(event) => { event.preventDefault(); void join(false); }} className="flex flex-wrap gap-3"><input aria-label="رمز دعوة الأصدقاء" className="input-field flex-1 min-w-0" value={code} maxLength={16} onChange={(event) => setCode(event.target.value)} placeholder="رمز الدعوة" dir="ltr" /><Button variant="outline" className="btn-ghost h-auto" disabled={busy || !code.trim()} type="submit">انضم للمجموعة</Button></form><p className="text-sm text-ink-soft">المجموعة تضم 4 طلاب كحد أقصى، بما فيهم صاحب المجموعة.</p></div> : <>
      <div className="flex flex-wrap items-center gap-3 text-sm"><span>رمز الدعوة:</span><code dir="ltr" className="text-brand-300">{query.data.circle.invite_code}</code><Button variant="ghost" size="icon" aria-label="نسخ رمز الدعوة" onClick={async () => { try { await navigator.clipboard.writeText(query.data?.circle.invite_code ?? ''); setMessage('تم نسخ رمز الدعوة'); } catch { setMessage('انسخ الرمز الظاهر لإرساله لأصحابك.'); } }}><Copy /></Button><span className="text-ink-soft">{query.data.members.length} / {CIRCLE_CAPACITY} طلاب</span></div>
      <div className="flex flex-wrap gap-2">{([['week','الأسبوع'],['month','الشهر'],['mastery','الدروس والأفكار']] as const).map(([id,label]) => <Button key={id} variant="outline" aria-pressed={period === id} className={`btn-ghost h-auto ${period === id ? 'border-brand-400 text-brand-300' : ''}`} onClick={() => setPeriod(id)}>{label}</Button>)}</div>
      {board[0] && <p className="text-brand-300 font-bold flex gap-2"><Trophy />{board[0].points > 0 ? `المتصدر: ${board[0].display_name}` : 'الصدارة لسه مستنية أول إنجاز!'}</p>}
      <div className="overflow-x-auto"><table className="w-full text-sm text-right"><thead><tr className="text-ink-soft"><th className="py-3">الطالب</th><th>المستوى</th><th>{period === 'mastery' ? 'دروس + أفكار' : 'ساعات'}</th><th>الدقة</th></tr></thead><tbody>{board.map((member, index) => <tr key={member.user_id} className="border-t border-night-700"><td className="py-4">{index + 1}. {member.display_name}{member.user_id === user.id ? ' (أنت)' : ''}</td><td>{member.level}</td><td>{period === 'mastery' ? member.points : (member.minutes / 60).toFixed(1)}</td><td>{member.accuracy === null ? '—' : `${member.accuracy}%`}</td></tr>)}</tbody></table></div>
      <p className="text-xs text-ink-soft">ترتيب الأسبوع والشهر حسب وقت المذاكرة المسجل، والإتقان حسب مجموع الدروس والأفكار. آخر تحديث: {new Date(query.dataUpdatedAt).toLocaleTimeString('ar-EG')}</p>
    </>}
    {message && <p role="status" className="text-sm text-ink-muted">{message}</p>}
  </section>;
}
