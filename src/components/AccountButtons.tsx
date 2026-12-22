import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { passwordError, usernameError, usernameToEmail } from '@/lib/account';
import { Button } from './ui/button';

export default function AccountButtons() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    const invalid = usernameError(name) ?? passwordError(password);
    if (invalid) { setError(invalid); return; }
    setBusy(true); setError('');
    try {
      const email = await usernameToEmail(name);
      const result = mode === 'in'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { data: { username: name.trim() } } });
      if (result.error) {
        const text = result.error.message.toLowerCase();
        setError(text.includes('already') ? 'الاسم ده متسجل قبل كده. ادخل بيه أو اختار اسم تاني.'
          : text.includes('invalid login') ? 'الاسم أو الباسوورد مش صح. لو نسيت الباسوورد كلّم مصطفى.'
          : text.includes('password') ? 'الباسوورد ضعيف أو معروف؛ اختار باسوورد تاني أقوى.'
          : 'تعذر الدخول. حاول تاني بعد شوية.');
      }
    } catch { setError('تعذر الدخول. اتأكد من اتصالك وحاول تاني.'); }
    finally { setBusy(false); }
  };
  return <form className="space-y-3 max-w-sm" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
    <div className="flex gap-2" role="group" aria-label="نوع الدخول">
      <Button type="button" variant="outline" aria-pressed={mode === 'in'} className={`btn-ghost h-auto flex-1 ${mode === 'in' ? 'border-brand-400 text-brand-300' : ''}`} onClick={() => { setMode('in'); setError(''); }}>عندي حساب</Button>
      <Button type="button" variant="outline" aria-pressed={mode === 'up'} className={`btn-ghost h-auto flex-1 ${mode === 'up' ? 'border-brand-400 text-brand-300' : ''}`} onClick={() => { setMode('up'); setError(''); }}>حساب جديد</Button>
    </div>
    <label className="block text-sm text-ink-muted">اسم الدخول<input className="input-field mt-2" value={name} maxLength={40} autoComplete="username" onChange={(event) => setName(event.target.value)} /></label>
    <label className="block text-sm text-ink-muted">الباسوورد<input className="input-field mt-2" type={showPassword ? "text" : "password"} dir="ltr" value={password} maxLength={72} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} onChange={(event) => setPassword(event.target.value)} /></label>
    <button type="button" className="text-sm text-brand-300" aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}</button>
    <Button type="submit" disabled={busy} className="btn-primary h-auto w-full">{mode === 'in' ? 'دخول' : 'إنشاء الحساب'}</Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <p className="text-xs text-ink-soft leading-6">نسيت الباسوورد؟ كلّم مصطفى وهو هيدخّلك بباسوورد جديد.</p>
  </form>;
}
