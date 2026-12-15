// Students sign in with a personal name; the auth backend needs an email, so the name maps to a private, stable address.
export const ACCOUNT_DOMAIN = 'students.scholar-track-spark.lovable.app';
export function normalizeUsername(name: string): string {
  return name.normalize('NFKC').trim().split(/\s+/).join(' ').toLowerCase();
}
export function usernameError(name: string): string | null {
  const length = [...normalizeUsername(name)].length;
  if (length < 3) return 'اكتب اسم من 3 حروف على الأقل.';
  if (length > 30) return 'الاسم طويل؛ خليه 30 حرف بالكتير.';
  return null;
}
export function passwordError(password: string): string | null {
  if (password.length < 6) return 'الباسوورد لازم يكون 6 حروف أو أرقام على الأقل.';
  if (password.length > 72) return 'الباسوورد طويل جدًا.';
  return null;
}
export async function usernameToEmail(name: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalizeUsername(name)));
  const hex = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 32);
  return `s${hex}@${ACCOUNT_DOMAIN}`;
}
