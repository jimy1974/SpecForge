import type { AgentRole, VoteValue, ConsensusState, Vote } from './agents';

export type SSEEventType =
  | 'debate:started'
  | 'debate:round_start'
  | 'turn:start'
  | 'turn:token'
  | 'turn:complete'
  | 'vote:cast'
  | 'round:complete'
  | 'consensus:reached'
  | 'synthesis:started'
  | 'synthesis:token'
  | 'synthesis:complete'
  | 'debate:error'
  | 'debate:done';

export interface SSEEnvelope<T = unknown> {
  type: SSEEventType;
  payload: T;
  timestamp: number;
}

export interface DebateStartedPayload {
  sessionId: string;
  idea: string;
  agentOrder: AgentRole[];
  maxRounds: number;
  turnsPerRound: number;
}

export interface RoundStartPayload {
  roundNumber: number;
  totalRounds: number;
}

export interface TurnStartPayload {
  turnId: string;
  agentRole: AgentRole;
  agentName: string;
  roundNumber: number;
  turnNumber: number;
}

export interface TurnTokenPayload {
  turnId: string;
  delta: string;
}

export interface TurnCompletePayload {
  turnId: string;
  agentRole: AgentRole;
  agentName: string;
  fullContent: string;
  roundNumber: number;
  turnNumber: number;
}

export interface VoteCastPayload {
  turnId: string;
  agentRole: AgentRole;
  vote: VoteValue;
  reason: string;
}

export interface RoundCompletePayload {
  roundNumber: number;
  votes: Partial<Record<AgentRole, Vote>>;
  consensusState: ConsensusState;
  agreeCount: number;
}

export interface SynthesisTokenPayload {
  delta: string;
}

export interface SynthesisCompletePayload {
  blueprintId: string;
}

export interface DebateErrorPayload {
  message: string;
  recoverable: boolean;
}
