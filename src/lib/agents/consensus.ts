import type { AgentRole, VoteValue, Vote, ConsensusState } from '@/types/agents';

const VOTE_REGEX = /---VOTE---\s*VOTE:\s*(agree|disagree|abstain)\s*REASON:\s*(.+?)\s*---END_VOTE---/s;

export function parseVote(content: string): Vote | null {
  const match = content.match(VOTE_REGEX);
  if (!match) return null;
  return {
    value: match[1] as VoteValue,
    reason: match[2].trim(),
  };
}

export function stripVoteBlock(content: string): string {
  return content.replace(/---VOTE---[\s\S]*?---END_VOTE---/, '').trim();
}

export interface ConsensusResult {
  state: ConsensusState;
  agreeCount: number;
  shouldSynthesize: boolean;
}

export function evaluateConsensus(
  votes: Partial<Record<AgentRole, Vote>>,
  currentRound: number,
  maxRounds: number
): ConsensusResult {
  const voteValues = Object.values(votes).map(v => v.value);
  const agreeCount = voteValues.filter(v => v === 'agree').length;
  const disagreeCount = voteValues.filter(v => v === 'disagree').length;
  const totalVotes = voteValues.length;

  // Forced synthesis at max rounds
  if (currentRound >= maxRounds) {
    return { state: 'forced', agreeCount, shouldSynthesize: true };
  }

  if (totalVotes < 4) {
    // Not all votes in yet
    return { state: 'no_consensus', agreeCount, shouldSynthesize: false };
  }

  // Strong consensus: all 4 agree
  if (agreeCount === 4) {
    return { state: 'strong_consensus', agreeCount, shouldSynthesize: true };
  }

  // Consensus: 3 agree + 1 abstain
  if (agreeCount === 3 && disagreeCount === 0) {
    return { state: 'consensus', agreeCount, shouldSynthesize: true };
  }

  // Weak consensus: 3 agree + 1 disagree
  if (agreeCount === 3 && disagreeCount === 1) {
    return { state: 'weak_consensus', agreeCount, shouldSynthesize: false };
  }

  return { state: 'no_consensus', agreeCount, shouldSynthesize: false };
}

export function formatVoteSummary(allVotes: Record<number, Partial<Record<AgentRole, Vote>>>): string {
  return Object.entries(allVotes).map(([round, votes]) => {
    const lines = Object.entries(votes).map(([role, vote]) =>
      `  ${role}: ${vote.value} — "${vote.reason}"`
    );
    return `Round ${round}:\n${lines.join('\n')}`;
  }).join('\n\n');
}
