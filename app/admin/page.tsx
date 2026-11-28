import type { Metadata } from 'next'
import { Suspense } from 'react'
import { requireAdmin } from '@/lib/auth'

export const metadata: Metadata = { title: 'Admin dashboard' }

export default function AdminHome() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <Suspense fallback={<p className="mt-4 opacity-70">Checking your access…</p>}>
        <DashboardContent />
      </Suspense>
    </main>
  )
}

async function DashboardContent() {
  await requireAdmin() // the real check for this page
  return (
    <p className="mt-4 opacity-80">
      Signed in as an administrator. The review queue and event tools arrive in the next parts.
    </p>
  )
}