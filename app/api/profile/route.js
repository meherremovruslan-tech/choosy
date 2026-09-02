import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { AVATAR_EMOJI } from '@/lib/avatars';

export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to update your profile.' }, { status: 401 });
  }

  const { displayName, avatarEmoji } = await req.json();

  if (avatarEmoji && !AVATAR_EMOJI.includes(avatarEmoji)) {
    return NextResponse.json({ error: 'Not a valid avatar.' }, { status: 400 });
  }

  const { error } = await supabase
    .from('users')
    .update({
      display_name: displayName?.trim() || null,
      avatar_emoji: avatarEmoji || null,
    })
    .eq('id', session.user.id);

  if (error) {
    console.error('update profile error:', error.message);
    return NextResponse.json({ error: 'Could not save your profile.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
