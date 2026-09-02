import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { TripForm } from '@/app/components/TripForm';

export default async function NewTripPage() {
  const session = await getServerSession(authOptions);

  const { data: user } = await supabase
    .from('users')
    .select('display_name, email')
    .eq('id', session.user.id)
    .single();

  const ownerName = user?.display_name?.trim() || user?.email?.split('@')[0] || 'Traveller';

  return <TripForm ownerName={ownerName} />;
}
