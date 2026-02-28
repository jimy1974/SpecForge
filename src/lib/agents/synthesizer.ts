import Groq from 'groq-sdk';
import { randomUUID } from 'crypto';
import type { Emitter } from '@/lib/sse/emitter';
import { BlueprintSchema } from '@/lib/blueprint/schema';
import { blueprintToMarkdown } from '@/lib/blueprint/exporter';
import type { SupabaseClient } from '@supabase/supabase-js';

// Use the versatile model for synthesis — needs a large context window
const MODEL = 'llama-3.3-70b-versatile';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

const SYNTHESIS_SYSTEM_PROMPT = `You are Alex, a Staff Software Architect. The design meeting has concluded and consensus has been reached (or the maximum rounds completed).

Your job is to synthesize everything discussed into a complete, production-ready technical blueprint.

You MUST output ONLY valid JSON that conforms exactly to this schema structure. No markdown fences, no preamble, no explanation — output the raw JSON object only.

The JSON must include ALL of these top-level keys:
- meta: { title, one_liner, problem_statement, target_users (array), core_value_proposition, mvp_scope_note }
- tech_stack: { frontend, backend, database, infrastructure, third_party_services } (each an array of { name, rationale, version?, alternatives_considered? })
- data_model: { tables (array of { name, description, columns, indexes, rls_policies }), er_summary }
- api_endpoints: array of { method, path, description, auth_required, request_body?, response_body?, notes? }
- component_architecture: { components (array of { name, path, type, description }), state_management, data_fetching_strategy }
- ux: { core_user_flows (array of { name, steps, happy_path }), key_screens (array of { name, description, key_elements }), design_decisions }
- deployment: { platform, environment_variables (array of { name, description, secret }), ci_cd, monitoring }
- risks: array of { title, severity, likelihood, description, mitigation }
- scaling_strategy: { initial_capacity, bottlenecks, scaling_triggers, caching_strategy }
- roadmap: { total_weeks, milestones (array of { week, title, deliverables }), critical_path }
- debate_summary: { consensus_state, key_decisions, open_questions, agent_positions (object) }

Be comprehensive and specific. The blueprint should be actionable — someone should be able to start building immediately from this document.`;

export interface SynthesisParams {
  sessionId: string;
  idea: string;
  transcript: string;
  voteSummary: string;
  emit: Emitter;
  supabase: SupabaseClient;
}

export async function runSynthesis(params: SynthesisParams): Promise<string> {
  const { sessionId, idea, transcript, voteSummary, emit, supabase } = params;

  const userMessage = `ORIGINAL IDEA:
"${idea}"

COMPLETE DEBATE TRANSCRIPT:
${transcript}

VOTE SUMMARY:
${voteSummary}

Now produce the complete Blueprint JSON. Be thorough and specific.`;

  let rawContent = '';

  const stream = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 8000,
    messages: [
      { role: 'system', content: SYNTHESIS_SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ],
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? '';
    if (delta) {
      rawContent += delta;
      emit('synthesis:token', { delta });
    }
  }

  // Parse and validate the JSON
  const blueprintId = randomUUID();
  let jsonContent: Record<string, unknown> | null = null;
  let markdownContent = '';

  try {
    // Strip any accidental markdown fences the model might add
    const cleaned = rawContent
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    const validated = BlueprintSchema.safeParse(parsed);

    if (validated.success) {
      jsonContent = validated.data as Record<string, unknown>;
      markdownContent = blueprintToMarkdown(validated.data);
    } else {
      // Save raw even if Zod validation fails — better than nothing
      jsonContent = parsed;
      markdownContent = `# Blueprint\n\nSynthesis completed. Raw output below.\n\n\`\`\`json\n${cleaned}\n\`\`\``;
    }
  } catch {
    // JSON parse failed entirely — save raw as markdown fallback
    markdownContent = `# Blueprint\n\n${rawContent}`;
  }

  await supabase.from('blueprints').upsert({
    id: blueprintId,
    session_id: sessionId,
    markdown_content: markdownContent,
    json_content: jsonContent,
  });

  return blueprintId;
}
