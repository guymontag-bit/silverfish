import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { Suspense } from 'react'
import { requireAdmin } from '@/lib/auth'
import { signOut } from '@/app/login/actions'

// Keeps every admin page out of search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="border-b border-neutral-300/60 bg-neutral-500/5">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-2 text-sm">
          <nav aria-label="Admin" className="flex gap-4 font-medium">
            <Link href="/admin" className="hover:underline">
              Dashboard
            </Link>
          </nav>
          {/* Personal details sit inside Suspense, never in the static shell. */}
          <Suspense fallback={<span className="opacity-60">…</span>}>
            <AccountMenu />
          </Suspense>
        </div>
      </div>
      {children}
    </>
  )
}

async function AccountMenu() {
  const { email } = await requireAdmin() // display only; each page does its own check
  return (
    <div className="flex items-center gap-3">
      <span className="opacity-70">{email}</span>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-md border border-neutral-400 px-2 py-1 font-semibold hover:bg-neutral-500/10"
        >
          Sign out
        </button>
      </form>
    </div>
  )
}