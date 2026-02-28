import Groq from 'groq-sdk';
import type { AgentRole } from '@/types/agents';
import type { Emitter } from '@/lib/sse/emitter';
import { PERSONAS, AGENT_ORDER } from './personas';

// Model choice: llama-3.3-70b-versatile — 128k context, fast, strong reasoning
const MODEL = 'llama-3.3-70b-versatile';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export interface RunTurnParams {
  turnId: string;
  agentRole: AgentRole;
  roundNumber: number;
  turnNumber: number;
  idea: string;
  conversationHistory: { role: 'user' | 'assistant'; content: string }[];
  emit: Emitter;
}

export interface RunTurnResult {
  fullContent: string;
}

export async function runAgentTurn(params: RunTurnParams): Promise<RunTurnResult> {
  const { turnId, agentRole, roundNumber, turnNumber, idea, conversationHistory, emit } = params;
  const persona = PERSONAS[agentRole];

  emit('turn:start', {
    turnId,
    agentRole,
    agentName: persona.name,
    roundNumber,
    turnNumber,
  });

  const contextMessage = buildContextMessage({
    idea,
    agentName: persona.name,
    roundNumber,
    turnNumber,
    isFirstTurn: conversationHistory.length === 0,
  });

  const messages = buildMessages(persona.systemPrompt, conversationHistory, contextMessage);

  let fullContent = '';

  const stream = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 1200,
    messages,
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? '';
    if (delta) {
      fullContent += delta;
      emit('turn:token', { turnId, delta });
    }
  }

  emit('turn:complete', {
    turnId,
    agentRole,
    agentName: persona.name,
    fullContent,
    roundNumber,
    turnNumber,
  });

  return { fullContent };
}

function buildContextMessage(params: {
  idea: string;
  agentName: string;
  roundNumber: number;
  turnNumber: number;
  isFirstTurn: boolean;
}): string {
  const { idea, agentName, roundNumber, turnNumber, isFirstTurn } = params;
  const agentTitles = AGENT_ORDER.map(r => `${PERSONAS[r].name} (${PERSONAS[r].title})`).join(', ');

  if (isFirstTurn) {
    return `You are participating in a technical design meeting to evaluate and plan the following app idea.

IDEA TO EVALUATE:
"${idea}"

MEETING CONTEXT:
- Round: ${roundNumber} of 3
- You are: ${agentName}, speaking as Turn ${turnNumber}
- Agents present: ${agentTitles}
- Goal: Through 3 rounds of debate, reach a shared understanding of how to build this idea well — with the right tech stack, scalable architecture, great UX, and a solid data model.

It is your turn to speak. Follow your system prompt instructions for Round ${roundNumber} Turn ${turnNumber}. Remember to include your VOTE block at the end.`;
  }

  return `It is now your turn. You are ${agentName}.
Round ${roundNumber} of 3, Turn ${turnNumber} of 4.
Respond to what the other agents have said. Follow your system prompt instructions. Remember your VOTE block.`;
}

type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

function buildMessages(
  systemPrompt: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  contextMessage: string
): ChatMessage[] {
  // Groq/OpenAI format: system message first, then alternating user/assistant
  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
  ];

  if (history.length === 0) {
    messages.push({ role: 'user', content: contextMessage });
    return messages;
  }

  // Interleave history — alternate user/assistant
  const interleaved: ChatMessage[] = history.map((entry, i) => ({
    role: i % 2 === 0 ? 'user' : 'assistant',
    content: entry.content,
  }));

  // Last message must be 'user' before we add the context prompt
  if (interleaved[interleaved.length - 1]?.role === 'user') {
    interleaved.push({ role: 'assistant', content: 'Understood, I\'ll respond now.' });
  }

  interleaved.push({ role: 'user', content: contextMessage });

  return [...messages, ...interleaved];
}
