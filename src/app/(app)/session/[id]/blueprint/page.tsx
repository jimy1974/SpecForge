import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { BlueprintShell } from '@/components/blueprint/blueprint-shell';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface BlueprintPageProps {
  params: Promise<{ id: string }>;
}

export default async function BlueprintPage({ params }: BlueprintPageProps) {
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

  if (session.status !== 'complete') {
    redirect(`/session/${id}`);
  }

  const { data: blueprint } = await supabase
    .from('blueprints')
    .select('*')
    .eq('session_id', id)
    .single();

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Sub-header */}
      <div className="border-b border-zinc-800 bg-zinc-950/80 sticky top-14 z-40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 h-11 flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-white px-2">
              ← Dashboard
            </Button>
          </Link>
          <span className="text-zinc-700">·</span>
          <Link href={`/session/${id}`}>
            <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-white px-2">
              War Room
            </Button>
          </Link>
          <span className="text-zinc-700">·</span>
          <span className="text-sm text-zinc-400 truncate max-w-xs">{session.title}</span>
        </div>
      </div>

      <BlueprintShell
        sessionId={id}
        jsonContent={blueprint?.json_content as Record<string, unknown> | null ?? null}
        markdownContent={blueprint?.markdown_content ?? null}
        ideaText={session.idea_text}
      />
    </div>
  );
}
