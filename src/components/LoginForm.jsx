'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabaseClient';

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export default function LoginForm({ next, authFailed }) {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(authFailed ? { type: 'error', text: 'Sign-in failed. Please try again.' } : null);

  const isSignup = mode === 'signup';

  async function onSubmit(e) {
    e.preventDefault();
    setMessage(null);

    if (isSignup && !USERNAME_RE.test(username)) {
      setMessage({ type: 'error', text: 'Username must be 3-20 characters: lowercase letters, numbers, underscore.' });
      return;
    }
    if (password.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }

    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.push(next);
          router.refresh();
        } else {
          setMessage({ type: 'ok', text: 'Check your email to confirm your account, then log in.' });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(next);
        router.refresh();
      }
    } catch (err) {
      setMessage({ type: 'error', text: err?.message ?? 'Something went wrong. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  async function github() {
    setMessage(null);
    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
      if (error) throw error;
    } catch (err) {
      setBusy(false);
      setMessage({ type: 'error', text: err?.message ?? 'Could not start GitHub sign-in.' });
    }
  }

  const input = 'w-full rounded-md border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent';

  return (
    <div className="glass w-full max-w-sm rounded-lg p-6">
      <h1 className="text-xl font-semibold tracking-tight">{isSignup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="mt-1 text-sm text-muted">
        {isSignup ? 'You will get a permanent DC-XXXX ID.' : 'Log in to run code and track progress.'}
      </p>

      <button
        type="button"
        onClick={github}
        disabled={busy}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-sm font-medium hover:bg-bg disabled:opacity-60"
      >
        <GitHubMark /> Continue with GitHub
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        {isSignup && (
          <div>
            <label htmlFor="username" className="mb-1 block text-xs text-muted">
              Username
            </label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              className={`${input} font-mono`}
              autoComplete="username"
              maxLength={20}
              required
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="mb-1 block text-xs text-muted">
            Email
          </label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" required />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-xs text-muted">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            minLength={8}
            required
          />
        </div>

        {message && (
          <p role="alert" className={`text-sm ${message.type === 'ok' ? 'text-accent' : 'text-danger'}`}>
            {message.text}
          </p>
        )}

        <button type="submit" disabled={busy} className="w-full rounded-md bg-accent px-3 py-2 text-sm font-medium text-black hover:brightness-110 disabled:opacity-60">
          {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        {isSignup ? 'Already have an account?' : 'New here?'}{' '}
        <button
          type="button"
          onClick={() => {
            setMode(isSignup ? 'login' : 'signup');
            setMessage(null);
          }}
          className="text-accent underline underline-offset-4"
        >
          {isSignup ? 'Log in' : 'Create an account'}
        </button>
      </p>
    </div>
  );
}
