import { createClient, createServiceClient } from '@/lib/supabase/server';
import { createEmitter } from '@/lib/sse/emitter';
import { runDebateOrchestrator } from '@/lib/agents/orchestrator';
import { NextRequest } from 'next/server';

export const maxDuration = 300; // 5 minutes for Vercel Pro
export const dynamic = 'force-dynamic';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;

  // Verify auth
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Verify session ownership + status
  const { data: session, error: sessionError } = await supabase
    .from('sessions')
    .select('id, user_id, idea_text, status')
    .eq('id', sessionId)
    .single();

  if (sessionError || !session) {
    return new Response('Session not found', { status: 404 });
  }

  if (session.user_id !== user.id) {
    return new Response('Forbidden', { status: 403 });
  }

  if (session.status !== 'pending') {
    return new Response(`Session already in status: ${session.status}`, { status: 409 });
  }

  // Validate idea length
  const ideaText = session.idea_text as string;
  if (!ideaText || ideaText.trim().length < 20) {
    return new Response('Idea too short', { status: 400 });
  }

  const serviceSupabase = createServiceClient();

  const stream = new ReadableStream({
    async start(controller) {
      const emit = createEmitter(controller);

      try {
        await runDebateOrchestrator({
          sessionId,
          idea: ideaText.trim(),
          emit,
          supabase: serviceSupabase,
        });
        emit('debate:done', {});
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        emit('debate:error', { message, recoverable: false });
        // Mark session as error
        await serviceSupabase
          .from('sessions')
          .update({ status: 'error' })
          .eq('id', sessionId);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
