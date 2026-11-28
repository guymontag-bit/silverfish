import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/app/login/actions'

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default function AdminHome() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Admin</h1>
      <Suspense fallback={<p className="mt-4 opacity-70">Checking your session…</p>}>
        <SessionInfo />
      </Suspense>
    </main>
  )
}

async function SessionInfo() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims) redirect('/login')

  const role = (claims.app_metadata as { role?: string } | undefined)?.role ?? 'none'

  return (
    <div className="mt-4 space-y-4">
      <p>
        Signed in as <strong>{claims.email}</strong> · role: <strong>{role}</strong>
      </p>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-lg border border-neutral-400 px-4 py-2 text-sm font-semibold hover:bg-neutral-500/10"
        >
          Sign out
        </button>
      </form>
    </div>
  )
}