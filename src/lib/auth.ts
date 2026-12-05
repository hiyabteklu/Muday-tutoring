// Minimal Supabase Auth client using the REST API (no extra dependency).
// Only the publishable key is used here; data access is protected by RLS.

const URL_BASE = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const STORAGE = 'muday.session';

export const authConfigured = Boolean(URL_BASE && KEY);

export interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: { id: string; email?: string };
}

async function call(path: string, body?: unknown, token?: string) {
  const res = await fetch(`${URL_BASE}/auth/v1/${path}`, {
    method: 'POST',
    headers: {
      apikey: KEY!,
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.msg || data.error_description || data.message || 'Request failed');
    (error as Error & { status?: number }).status = res.status;
    throw error;
  }
  return data;
}

function save(session: Session | null) {
  try {
    if (session) localStorage.setItem(STORAGE, JSON.stringify(session));
    else localStorage.removeItem(STORAGE);
  } catch {
    // storage unavailable: the session lasts until reload
  }
}

function read(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE) || 'null');
  } catch {
    return null;
  }
}

export async function loadSession(): Promise<Session | null> {
  const session = read();
  if (!session) return null;
  if (session.expires_at * 1000 > Date.now() + 60_000) return session;
  try {
    const fresh: Session = await call('token?grant_type=refresh_token', { refresh_token: session.refresh_token });
    save(fresh);
    return fresh;
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status && status < 500) save(null);
    return null;
  }
}

export async function signIn(email: string, password: string): Promise<Session> {
  const session: Session = await call('token?grant_type=password', { email, password });
  save(session);
  return session;
}

/** Returns a session, or null when the user must confirm their email first. */
export async function signUp(fullName: string, email: string, password: string): Promise<Session | null> {
  const redirect = encodeURIComponent(window.location.origin);
  const data = await call(`signup?redirect_to=${redirect}`, { email, password, data: { full_name: fullName } });
  if (!data.access_token) return null;
  save(data as Session);
  return data as Session;
}

export async function signOut(session: Session) {
  save(null);
  await call('logout?scope=local', undefined, session.access_token).catch(() => {});
}

/** Reads the result of an email confirmation link, then removes it from the address bar. */
export function consumeRedirectMessage(): string {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const error = params.get('error_description');
  const confirmed = params.has('access_token');
  if (!error && !confirmed) return '';
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  return error ?? 'Email confirmed. Please sign in.';
}
