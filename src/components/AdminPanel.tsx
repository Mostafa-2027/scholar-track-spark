import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { KeyRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAccount } from '@/contexts/AccountContext';
import { listStudents, resetStudentPassword } from '@/lib/admin.functions';
import { passwordError } from '@/lib/account';
import { Button } from './ui/button';

export default function AdminPanel() {
  const { user } = useAccount();
  const fetchStudents = useServerFn(listStudents);
  const reset = useServerFn(resetStudentPassword);
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const admin = useQuery({
    queryKey: ['is-admin', user?.id], enabled: !!user,
    queryFn: async () => { const result = await supabase.rpc('has_role', { _user_id: user?.id ?? '', _role: 'admin' }); return result.data === true; },
  });
  const students = useQuery({ queryKey: ['students', user?.id], enabled: admin.data === true, queryFn: () => fetchStudents() });
  const change = useMutation({
    mutationFn: (input: { userId: string; password: string }) => reset({ data: input }),
    onSuccess: (result) => { setMessage(result.ok ? 'تم تغيير الباسوورد ✓ ابعته للطالب.' : 'تعذر تغيير الباسوورد. جرّب باسوورد تاني.'); if (result.ok) setPassword(''); },
    onError: () => setMessage('تعذر تغيير الباسوورد. حاول تاني.'),
  });
  if (admin.data !== true) return null;
  return <section className="mt-6 border-t border-night-700 py-5 space-y-3 max-w-sm">
    <h3 className="font-bold flex gap-2"><KeyRound className="h-5 w-5 text-brand-300" />لوحة المشرف · طالب نسي الباسوورد</h3>
    {students.isPending ? <p role="status" className="text-sm text-ink-muted">بنجيب أسماء الطلاب...</p> : students.isError ? <p role="alert" className="text-sm text-destructive">تعذر تحميل أسماء الطلاب.</p> : <form className="space-y-3" onSubmit={(event) => {
      event.preventDefault();
      const invalid = !studentId ? 'اختار الطالب الأول.' : passwordError(password);
      if (invalid) { setMessage(invalid); return; }
      setMessage(''); change.mutate({ userId: studentId, password });
    }}>
      <label className="block text-sm text-ink-muted">الطالب<select className="input-field mt-2" value={studentId} onChange={(event) => setStudentId(event.target.value)}><option value="">اختار اسم الطالب</option>{students.data.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select></label>
      <label className="block text-sm text-ink-muted">الباسوورد الجديد<input className="input-field mt-2" dir="ltr" value={password} maxLength={72} autoComplete="off" onChange={(event) => setPassword(event.target.value)} /></label>
      <Button type="submit" disabled={change.isPending} className="btn-primary h-auto">غيّر الباسوورد</Button>
    </form>}
    {message && <p role="status" className="text-sm text-ink-muted">{message}</p>}
  </section>;
}
