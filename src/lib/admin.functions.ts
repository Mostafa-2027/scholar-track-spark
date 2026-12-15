import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

type Caller = { supabase: { rpc: (fn: 'has_role', args: { _user_id: string; _role: 'admin' }) => PromiseLike<{ data: boolean | null }> }; userId: string };
async function requireAdmin(context: Caller) {
  const { data } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (data !== true) throw new Error('Forbidden');
}

export const listStudents = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) throw new Error('Could not list students');
    return data.users.map((user) => {
      const name = (user.user_metadata as Record<string, unknown> | null)?.['username'];
      return { id: user.id, name: typeof name === 'string' && name ? name : (user.email ?? 'بدون اسم') };
    }).sort((a, b) => a.name.localeCompare(b.name));
  });

export const resetStudentPassword = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ userId: z.uuid(), password: z.string().min(6).max(72) }).parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, { password: data.password });
    if (error) { console.error('password reset failed', error.message); return { ok: false }; }
    return { ok: true };
  });
