import { randomUUID } from 'crypto';
import type { AgentRole, Vote } from '@/types/agents';
import type { Emitter } from '@/lib/sse/emitter';
import { AGENT_ORDER, MAX_ROUNDS, TURNS_PER_ROUND, PERSONAS } from './personas';
import { runAgentTurn } from './debate-runner';
import { parseVote, evaluateConsensus, formatVoteSummary } from './consensus';
import { runSynthesis } from './synthesizer';
import type { SupabaseClient } from '@supabase/supabase-js';

export interface OrchestratorParams {
  sessionId: string;
  idea: string;
  emit: Emitter;
  supabase: SupabaseClient;
}

export async function runDebateOrchestrator(params: OrchestratorParams): Promise<void> {
  const { sessionId, idea, emit, supabase } = params;

  const conversationHistory: { role: 'user' | 'assistant'; content: string }[] = [];
  const allVotes: Record<number, Partial<Record<AgentRole, Vote>>> = {};

  emit('debate:started', {
    sessionId,
    idea,
    agentOrder: AGENT_ORDER,
    maxRounds: MAX_ROUNDS,
    turnsPerRound: TURNS_PER_ROUND,
  });

  // Update session status to debating
  await supabase
    .from('sessions')
    .update({ status: 'debating' })
    .eq('id', sessionId);

  let synthesisTriggered = false;

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    emit('debate:round_start', { roundNumber: round, totalRounds: MAX_ROUNDS });
    allVotes[round] = {};

    for (let turnIdx = 0; turnIdx < TURNS_PER_ROUND; turnIdx++) {
      const agentRole = AGENT_ORDER[turnIdx];
      const turnNumber = turnIdx + 1;
      const turnId = randomUUID();

      const { fullContent } = await runAgentTurn({
        turnId,
        agentRole,
        roundNumber: round,
        turnNumber,
        idea,
        conversationHistory: [...conversationHistory],
        emit,
      });

      // Parse vote
      const vote = parseVote(fullContent);
      if (vote) {
        allVotes[round][agentRole] = vote;
        emit('vote:cast', {
          turnId,
          agentRole,
          vote: vote.value,
          reason: vote.reason,
        });
      }

      // Save turn to Supabase
      await supabase.from('debate_turns').insert({
        id: turnId,
        session_id: sessionId,
        round_number: round,
        turn_number: turnNumber,
        agent_role: agentRole,
        content: fullContent,
        vote: vote?.value ?? null,
      });

      // Append to history — attribute with agent name for context
      const attributed = `[${PERSONAS[agentRole].name} - ${PERSONAS[agentRole].title}]:\n${fullContent}`;
      conversationHistory.push({
        role: conversationHistory.length % 2 === 0 ? 'user' : 'assistant',
        content: attributed,
      });
    }

    // Evaluate consensus after each round
    const consensusResult = evaluateConsensus(allVotes[round], round, MAX_ROUNDS);

    emit('round:complete', {
      roundNumber: round,
      votes: allVotes[round],
      consensusState: consensusResult.state,
      agreeCount: consensusResult.agreeCount,
    });

    if (consensusResult.shouldSynthesize) {
      if (consensusResult.state !== 'forced') {
        emit('consensus:reached', {
          roundNumber: round,
          state: consensusResult.state,
        });
      }
      synthesisTriggered = true;
      break;
    }
  }

  // Run synthesis
  emit('synthesis:started', {});

  await supabase
    .from('sessions')
    .update({ status: 'synthesizing' })
    .eq('id', sessionId);

  const voteSummary = formatVoteSummary(allVotes);
  const fullTranscript = conversationHistory.map(t => t.content).join('\n\n---\n\n');

  const blueprintId = await runSynthesis({
    sessionId,
    idea,
    transcript: fullTranscript,
    voteSummary,
    emit,
    supabase,
  });

  emit('synthesis:complete', { blueprintId });

  await supabase
    .from('sessions')
    .update({ status: 'complete' })
    .eq('id', sessionId);

  void synthesisTriggered; // used for control flow above
}
