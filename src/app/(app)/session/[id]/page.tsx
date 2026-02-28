import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { WarRoomShell } from '@/components/war-room/war-room-shell';

interface SessionPageProps {
  params: Promise<{ id: string }>;
}

export default async function SessionPage({ params }: SessionPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: session } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (!session) notFound();

  // If already complete, redirect to blueprint
  if (session.status === 'complete') {
    redirect(`/session/${id}/blueprint`);
  }

  return (
    <WarRoomShell
      sessionId={id}
      ideaText={session.idea_text}
      sessionStatus={session.status}
    />
  );
}
