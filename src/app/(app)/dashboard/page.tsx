import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { SessionCard } from '@/components/dashboard/session-card';
import { Button } from '@/components/ui/button';
import type { Session } from '@/types/database';

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Projects</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Each project is a full AI-powered design session
          </p>
        </div>
        <Link href="/session/new">
          <Button className="bg-violet-600 hover:bg-violet-500 text-white">
            + New Project
          </Button>
        </Link>
      </div>

      {sessions && sessions.length > 0 ? (
        <div className="grid gap-4">
          {sessions.map((session: Session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 border border-dashed border-zinc-800 rounded-xl">
          <div className="text-5xl mb-4">⚡</div>
          <h2 className="text-lg font-semibold text-white mb-2">No projects yet</h2>
          <p className="text-zinc-400 text-sm mb-6 max-w-sm mx-auto">
            Describe your app idea and our AI expert panel will debate how to build it — before you write a single line of code.
          </p>
          <Link href="/session/new">
            <Button className="bg-violet-600 hover:bg-violet-500 text-white">
              Launch your first project
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
