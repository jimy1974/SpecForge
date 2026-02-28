import { createClient } from '@/lib/supabase/server';
import { blueprintToMarkdown } from '@/lib/blueprint/exporter';
import { BlueprintSchema } from '@/lib/blueprint/schema';
import { NextRequest } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;
  const format = req.nextUrl.searchParams.get('format') ?? 'markdown';

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Verify session ownership and get blueprint
  const { data: blueprint, error } = await supabase
    .from('blueprints')
    .select('*, sessions!inner(user_id)')
    .eq('session_id', sessionId)
    .single();

  if (error || !blueprint) {
    return new Response('Blueprint not found', { status: 404 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((blueprint as any).sessions.user_id !== user.id) {
    return new Response('Forbidden', { status: 403 });
  }

  if (format === 'json') {
    return new Response(JSON.stringify(blueprint.json_content, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="blueprint-${sessionId}.json"`,
      },
    });
  }

  // Markdown format
  let markdown = blueprint.markdown_content;

  // If we have valid JSON, regenerate fresh markdown
  if (blueprint.json_content) {
    const validated = BlueprintSchema.safeParse(blueprint.json_content);
    if (validated.success) {
      markdown = blueprintToMarkdown(validated.data);
    }
  }

  return new Response(markdown ?? '# Blueprint\n\nNo content available.', {
    headers: {
      'Content-Type': 'text/markdown',
      'Content-Disposition': `attachment; filename="blueprint-${sessionId}.md"`,
    },
  });
}
