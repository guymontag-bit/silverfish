import type { Metadata } from 'next'
import Link from 'next/link'
import { signOut } from '@/app/login/actions'

export const metadata: Metadata = {
  title: 'Not authorized',
  robots: { index: false, follow: false },
}

export default function NotAuthorized() {
  return (
    <main id="main" className="mx-auto max-w-sm px-4 py-16 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Not authorized</h1>
      <p className="mt-3 text-sm opacity-70">
        This account does not have administrator access.
      </p>
      <div className="mt-6 flex items-center justify-center gap-4">
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-lg border border-neutral-400 px-4 py-2 text-sm font-semibold hover:bg-neutral-500/10"
          >
            Sign out
          </button>
        </form>
        <Link href="/" className="text-sm font-medium text-blue-700 hover:underline dark:text-blue-400">
          Back to all events
        </Link>
      </div>
    </main>
  )
}