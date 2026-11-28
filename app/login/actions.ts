'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type SignInState = { error: string | null; email: string }

export async function signIn(
  _previous: SignInState,
  formData: FormData
): Promise<SignInState> {
  const rawEmail = formData.get('email')
  const password = formData.get('password')

  if (typeof rawEmail !== 'string' || typeof password !== 'string') {
    return { error: 'Enter your email and password.', email: '' }
  }

  const email = rawEmail.trim()

  if (!email || !password) {
    return { error: 'Enter your email and password.', email }
  }
  if (email.length > 320 || password.length > 1000) {
    return { error: 'Incorrect email or password.', email: '' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    // The visitor sees a generic message. The real reason goes to the server log
    // (never log the email or password).
    console.error('Sign-in failed:', error.code ?? error.message)
    return { error: 'Incorrect email or password.', email }
  }

  // redirect() works by throwing, so it must NOT sit inside a try/catch.
  redirect('/admin')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}