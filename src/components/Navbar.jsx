'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabaseClient';
import UserBadge from './UserBadge';

const LINKS = [
  { href: '/courses', label: 'Courses' },
  { href: '/practice', label: 'Practice' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [auth, setAuth] = useState({ loading: true, user: null, profile: null });

  useEffect(() => {
    let active = true;
    let supabase;
    try {
      supabase = getSupabaseBrowserClient();
    } catch {
      setAuth({ loading: false, user: null, profile: null });
      return undefined;
    }

    async function load(user) {
      if (!user) {
        if (active) setAuth({ loading: false, user: null, profile: null });
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('dc_id, username, solved_count')
        .eq('id', user.id)
        .maybeSingle();
      if (active) setAuth({ loading: false, user, profile: data ?? null });
    }

    // Do not await Supabase calls inside this callback; defer them.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => load(session?.user ?? null), 0);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function logout() {
    try {
      await getSupabaseBrowserClient().auth.signOut();
    } finally {
      router.push('/');
      router.refresh();
    }
  }

  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="glass sticky top-0 z-40 h-14 border-b border-line">
      <nav className="mx-auto flex h-full max-w-7xl items-center gap-4 px-4 sm:px-6" aria-label="Main">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <img src="/logo.svg" alt="" width={24} height={24} />
          <span>DadaCode</span>
        </Link>

        <div className="flex items-center gap-1 text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded px-2.5 py-1.5 ${isActive(l.href) ? 'bg-surface text-ink' : 'text-muted hover:text-ink'}`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3 text-sm">
          {auth.loading ? (
            <span className="h-6 w-20 animate-pulse rounded bg-surface" aria-hidden="true" />
          ) : auth.user ? (
            <>
              <Link href="/dashboard" className="flex items-center gap-2" title="Dashboard">
                <UserBadge dcId={auth.profile?.dc_id} />
                {auth.profile?.username && <span className="hidden text-muted sm:inline">{auth.profile.username}</span>}
                {!auth.profile && <span className="text-muted">Dashboard</span>}
              </Link>
              <button onClick={logout} className="rounded border border-line px-2.5 py-1 text-muted hover:text-ink">
                Log out
              </button>
            </>
          ) : (
            <Link href="/login" className="rounded bg-accent px-3 py-1.5 font-medium text-black hover:brightness-110">
              Log in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
