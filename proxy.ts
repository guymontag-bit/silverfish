import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  // Only admin pages and the login page. Public pages stay untouched and cacheable.
  matcher: ['/admin/:path*', '/login'],
}