import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabaseServer';
import { safeNextPath } from '@/lib/safeRedirect';

/**
 * OAuth (GitHub) and email-confirmation links land here with a one-time `code`.
 * We exchange it for a session cookie, then redirect to a validated same-site path.
 */
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeNextPath(searchParams.get('next'));

  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(`${origin}${next}`);
    } catch (err) {
      console.error('[auth/callback] exchange failed:', err.message);
    }
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
