import { useCallback, useEffect, useRef, useState } from 'react';
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { useAccount } from '@/contexts/AccountContext';
import { defaultData, loadData } from '@/lib/storage';
import type { AppData } from '@/lib/types';
import ThanaweyaApp from './ThanaweyaApp';
import { Button } from './ui/button';

export default function CloudLearning() {
  const { user, loading } = useAccount();
  const owner = user?.id ?? 'guest';
  const [loaded, setLoaded] = useState<{ owner: string; data: AppData; version: number } | null>(null);
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [canImport, setCanImport] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef<AppData | null>(null);
  const activeOwner = useRef(owner);
  activeOwner.current = owner;
  useEffect(() => {
    if (loading) return;
    let alive = true;
    clearTimeout(timer.current); timer.current = undefined; pending.current = null;
    setFailed(false); setStatus('');
    if (!user) { setLoaded({ owner, data: loadData(), version: 0 }); setCanImport(false); return; }
    const read = async () => {
      const result = await supabase.from('learning_states').select('data, updated_at').eq('user_id', user.id).maybeSingle();
      if (!alive) return;
      if (result.error) { setFailed(true); return; }
      let initial = result.data?.data as unknown as AppData | undefined;
      try {
        const cache = JSON.parse(localStorage.getItem(`joker_account_${user.id}`) ?? 'null') as { data: AppData; at: number } | null;
        if (cache?.data && cache.at > new Date(result.data?.updated_at ?? 0).getTime()) initial = cache.data;
      } catch { /* fall back to the saved account */ }
      const next = { ...defaultData(), ...initial, stats: { ...defaultData().stats, ...initial?.stats } };
      setCanImport(!next.profile && !!loadData().profile);
      setLoaded({ owner, data: next, version: 0 });
      setStatus('تقدمك مرتبط بحسابك');
    };
    void read();
    return () => { alive = false; clearTimeout(timer.current); timer.current = undefined; };
  }, [user?.id, loading, retry]);
  const save = useCallback((data: AppData) => {
    if (!user || activeOwner.current !== user.id) return;
    if (data.profile) setCanImport(false);
    try { localStorage.setItem(`joker_account_${user.id}`, JSON.stringify({ data, at: Date.now() })); } catch { /* Cloud save still proceeds when device storage is full. */ }
    setStatus('جارٍ حفظ تقدمك...');
    pending.current = data;
    if (timer.current !== undefined) return;
    const flush = async () => {
      const next = pending.current; pending.current = null;
      if (!next || activeOwner.current !== user.id) { timer.current = undefined; return; }
      setStatus('جارٍ حفظ تقدمك...');
      const result = await supabase.rpc('save_learning_state', { payload: next as unknown as Json }).catch(() => ({ error: true }));
      if (activeOwner.current !== user.id) return;
      setStatus(result.error ? 'تعذر الحفظ المتصل؛ صدّر نسخة احتياطية وحاول مجددًا.' : 'تم حفظ تقدمك في حسابك ✓');
      timer.current = undefined;
      if (pending.current) timer.current = setTimeout(() => { void flush(); }, 1500);
    };
    timer.current = setTimeout(() => { void flush(); }, 1500);
  }, [user?.id]);
  if (loading || loaded?.owner !== owner) return <div className="min-h-screen bg-night-950 text-ink-strong flex flex-col items-center justify-center gap-4"><p role="status">{failed ? 'تعذر تحميل تقدم حسابك. لن نغيّر بياناتك المحفوظة.' : 'بنجهز تقدمك...'}</p>{failed && <><Button onClick={() => setRetry((value) => value + 1)}>حاول تاني</Button><Button variant="outline" onClick={() => supabase.auth.signOut()}>تسجيل الخروج</Button></>}</div>;
  return <>
    {user && canImport && <div className="bg-night-900 text-ink-muted text-xs px-4 py-2 flex justify-center"><Button variant="outline" className="btn-ghost h-auto text-xs" onClick={() => { const guest = loadData(); setLoaded({ owner, data: guest, version: loaded.version + 1 }); setCanImport(false); save(guest); }}>نقل تقدمي من هذا الجهاز لحسابي</Button></div>}
    <ThanaweyaApp key={`${owner}-${loaded.version}`} initialData={loaded.data} {...(user ? { onData: save, saveStatus: status } : {})} />
  </>;
}
