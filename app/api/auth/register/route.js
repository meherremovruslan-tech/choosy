import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase } from '@/lib/supabase';

export async function POST(req) {
  const { email, password } = await req.json();

  if (!email || !password || password.length < 8) {
    return NextResponse.json(
      { error: 'Enter an email and a password of at least 8 characters.' },
      { status: 400 }
    );
  }

  const cleanEmail = email.toLowerCase().trim();

  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('email', cleanEmail)
    .single();
  if (existing) {
    return NextResponse.json({ error: 'An account with that email already exists.' }, { status: 409 });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const { error } = await supabase
    .from('users')
    .insert({ email: cleanEmail, password_hash, email_verified: true });

  if (error) {
    console.error('register insert error:', error.message);
    return NextResponse.json({ error: 'Could not create the account.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
