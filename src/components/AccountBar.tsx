import React, { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { authConfigured, consumeRedirectMessage, loadSession, Session, signIn, signOut, signUp } from '../lib/auth';

const primary = 'rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50';
const small = 'rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';

const stagger = (i: number) => ({ '--i': i }) as React.CSSProperties;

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

  const showForm = open && !session;

  return (
    <section className="px-3 pt-2 text-slate-900 dark:text-slate-100 sm:px-8">
      <div className="ios-account mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-3 py-1.5 pl-2.5 pr-1.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="ios-avatar" aria-hidden="true">
              {session ? String(session.user.email || '?').charAt(0).toUpperCase() : <User className="h-4 w-4" />}
            </span>
            <span className="truncate text-sm font-medium">
              {session ? `Signed in: ${session.user.email}` : 'Account (testing)'}
            </span>
          </div>
          {session ? (
            <button className={small} onClick={() => signOut(session).then(() => setSession(null))}>
              Sign out
            </button>
          ) : (
            <button className={small} onClick={() => setOpen(!open)} aria-expanded={open}>
              {open ? 'Close' : 'Sign in'}
            </button>
          )}
        </div>

        <div className="ios-collapse" data-open={showForm} inert={!showForm}>
          <div>
            <form onSubmit={submit} className="mx-auto flex max-w-sm flex-col px-3 pb-5 pt-2">
              <div className="ios-seg ios-field mb-4" data-pos={creating ? 1 : 0} style={stagger(0)}>
                <button
                  type="button"
                  aria-pressed={!creating}
                  className="py-2 text-sm font-semibold"
                  onClick={() => {
                    setCreating(false);
                    setMessage('');
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  aria-pressed={creating}
                  className="py-2 text-sm font-semibold"
                  onClick={() => {
                    setCreating(true);
                    setMessage('');
                  }}
                >
                  Create account
                </button>
              </div>

              <div className="ios-collapse" data-open={creating} inert={!creating}>
                <div className="pb-2.5">
                  <input
                    className="w-full py-3 text-sm"
                    placeholder="Full name"
                    autoComplete="name"
                    required={creating}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              <input
                className="ios-field mb-2.5 w-full py-3 text-sm"
                style={stagger(1)}
                type="email"
                placeholder="Email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                className="ios-field mb-4 w-full py-3 text-sm"
                style={stagger(2)}
                type="password"
                placeholder="Password (8+ characters)"
                autoComplete={creating ? 'new-password' : 'current-password'}
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button className={`ios-field w-full ${primary}`} style={stagger(3)} type="submit" disabled={busy}>
                {busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}
              </button>
              {message && (
                <p role="status" className="mt-3 rounded-2xl bg-slate-500/10 px-4 py-2.5 text-center text-xs">
                  {message}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
