import React, { useEffect, useState } from 'react';
import { authConfigured, consumeRedirectMessage, loadSession, Session, signIn, signOut, signUp } from '../lib/auth';

const input =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const button = 'rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50';

export default function AccountBar() {
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authConfigured) return;
    const note = consumeRedirectMessage();
    if (note) {
      setMessage(note);
      setOpen(true);
    }
    loadSession().then(setSession);
  }, []);

  if (!authConfigured) return null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const result = creating ? await signUp(name.trim(), email.trim(), password) : await signIn(email.trim(), password);
      if (result) {
        setSession(result);
        setOpen(false);
      } else {
        setCreating(false);
        setMessage('Check your email for a confirmation link, then sign in.');
      }
      setPassword('');
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="border-b border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate">{session ? `Signed in: ${session.user.email}` : 'Account (testing)'}</span>
        {session ? (
          <button className={button} onClick={() => signOut(session).then(() => setSession(null))}>
            Sign out
          </button>
        ) : (
          <button className={button} onClick={() => setOpen(!open)} aria-expanded={open}>
            {open ? 'Close' : 'Sign in'}
          </button>
        )}
      </div>
      {open && !session && (
        <form onSubmit={submit} className="mx-auto mt-3 flex max-w-sm flex-col gap-2 pb-2">
          {creating && (
            <input className={input} placeholder="Full name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <input className={input} type="email" placeholder="Email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={input} type="password" placeholder="Password (8+ characters)" autoComplete={creating ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className={button} type="submit" disabled={busy}>
            {busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}
          </button>
          <button type="button" className="text-emerald-700 underline dark:text-emerald-400" onClick={() => { setCreating(!creating); setMessage(''); }}>
            {creating ? 'I already have an account' : 'Create a new account'}
          </button>
          {message && <p role="status">{message}</p>}
        </form>
      )}
    </section>
  );
}
