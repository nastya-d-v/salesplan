import { supabase } from './supabase';

export function getUserDisplayName(user: { email?: string | null; user_metadata?: Record<string, unknown> } | null): string {
  if (!user) return '';
  const raw = user.user_metadata?.name;
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  return user.email ?? '';
}

export function getAuthRedirectUrl(path = '/auth/reset-password'): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${path}`;
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  return siteUrl ? `${siteUrl}${path}` : `http://localhost:3000${path}`;
}

function parseAuthParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  const fromHash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const fromSearch = new URLSearchParams(window.location.search);
  const merged = new URLSearchParams(fromSearch);
  fromHash.forEach((value, key) => merged.set(key, value));
  return merged;
}

/** Обрабатывает ссылку из письма (PKCE code, hash tokens или verifyOTP). */
export async function establishRecoverySession(): Promise<{ ok: true } | { ok: false; error: string }> {
  const params = parseAuthParams();

  const authError = params.get('error_description') || params.get('error');
  if (authError) {
    return { ok: false, error: authError };
  }

  const code = params.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const accessToken = params.get('access_token');
  if (accessToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: params.get('refresh_token') ?? '',
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const tokenHash = params.get('token_hash');
  if (tokenHash) {
    const type = params.get('type') === 'recovery' ? 'recovery' : 'email';
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (session) return { ok: true };

  return { ok: false, error: 'invalid_link' };
}

export async function sendPasswordResetEmail(email: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return { ok: false, error: 'invalid_input' };

  const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
    redirectTo: getAuthRedirectUrl('/auth/reset-password'),
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function updatePassword(password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const trimmed = password.trim();
  if (trimmed.length < 6) return { ok: false, error: 'password_too_short' };

  const { error } = await supabase.auth.updateUser({ password: trimmed });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function deleteOwnAccount(): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { ok: false, error: 'not_authenticated' };

  const { error } = await supabase.rpc('delete_own_account');
  if (error) {
    const message = error.message.toLowerCase();
    if (
      message.includes('does not exist') ||
      message.includes('could not find') ||
      message.includes('pgrst202') ||
      (message.includes('function') && message.includes('not found'))
    ) {
      return { ok: false, error: 'rpc_not_found' };
    }
    return { ok: false, error: error.message };
  }

  await supabase.auth.signOut();
  return { ok: true };
}
