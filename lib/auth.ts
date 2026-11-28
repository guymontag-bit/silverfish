import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// The one place that answers: "is this request from a signed-in administrator?"
// Call it at the top of EVERY admin page component and EVERY admin Server Action.
// A layout may call it for display, but a layout check is never enough on its own.
export async function requireAdmin() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  const claims = data?.claims

  // Not signed in (or the token failed verification).
  if (error || !claims) redirect('/login')

  // Signed in, but not an administrator.
  const role = (claims.app_metadata as { role?: string } | undefined)?.role
  if (role !== 'admin') redirect('/not-authorized')

  return {
    supabase, // a client that acts as this admin, for database calls
    userId: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : '',
  }
}