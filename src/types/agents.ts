export type AgentRole = 'pm' | 'architect' | 'ux' | 'db';
export type VoteValue = 'agree' | 'disagree' | 'abstain';
export type ConsensusState = 'strong_consensus' | 'consensus' | 'weak_consensus' | 'no_consensus' | 'forced';

export interface AgentMeta {
  role: AgentRole;
  name: string;
  title: string;
  color: string;       // tailwind color token e.g. 'violet'
  bgColor: string;     // e.g. 'bg-violet-500'
  textColor: string;   // e.g. 'text-violet-400'
  borderColor: string; // e.g. 'border-violet-500'
  emoji: string;
  systemPrompt: string;
}

export interface Vote {
  value: VoteValue;
  reason: string;
}

export interface DebateTurn {
  turnId: string;
  agentRole: AgentRole;
  agentName: string;
  roundNumber: number;
  turnNumber: number;
  content: string;
  isStreaming: boolean;
  vote?: Vote;
  createdAt: number;
}

export interface RoundSummary {
  roundNumber: number;
  votes: Partial<Record<AgentRole, Vote>>;
  consensusState: ConsensusState;
  agreeCount: number;
}

export interface OrchestratorState {
  sessionId: string;
  idea: string;
  conversationHistory: { role: 'user' | 'assistant'; content: string }[];
  currentRound: number;
  allVotes: Record<number, Partial<Record<AgentRole, Vote>>>;
}
