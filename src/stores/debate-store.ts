import { create } from 'zustand';
import type { AgentRole, Vote, ConsensusState, DebateTurn, RoundSummary } from '@/types/agents';
import type {
  TurnStartPayload,
  TurnTokenPayload,
  TurnCompletePayload,
  VoteCastPayload,
  RoundCompletePayload,
} from '@/types/sse';

type DebateStatus = 'idle' | 'streaming' | 'synthesizing' | 'complete' | 'error';

interface DebateState {
  sessionId: string | null;
  status: DebateStatus;
  currentRound: number;
  currentTurnId: string | null;
  currentAgent: AgentRole | null;
  turns: DebateTurn[];
  roundSummaries: RoundSummary[];
  synthesisContent: string;
  error: string | null;

  // Actions
  initSession: (sessionId: string) => void;
  setStatus: (status: DebateStatus) => void;
  setRound: (round: number) => void;
  startTurn: (payload: TurnStartPayload) => void;
  appendToken: (payload: TurnTokenPayload) => void;
  completeTurn: (payload: TurnCompletePayload) => void;
  castVote: (payload: VoteCastPayload) => void;
  completeRound: (payload: RoundCompletePayload) => void;
  appendSynthesisToken: (delta: string) => void;
  setError: (message: string) => void;
  reset: () => void;
}

const initialState = {
  sessionId: null,
  status: 'idle' as DebateStatus,
  currentRound: 0,
  currentTurnId: null,
  currentAgent: null,
  turns: [] as DebateTurn[],
  roundSummaries: [] as RoundSummary[],
  synthesisContent: '',
  error: null,
};

export const useDebateStore = create<DebateState>((set) => ({
  ...initialState,

  initSession: (sessionId) => set({ ...initialState, sessionId, status: 'idle' }),

  setStatus: (status) => set({ status }),

  setRound: (round) => set({ currentRound: round }),

  startTurn: (payload) => set((state) => {
    const newTurn: DebateTurn = {
      turnId: payload.turnId,
      agentRole: payload.agentRole,
      agentName: payload.agentName,
      roundNumber: payload.roundNumber,
      turnNumber: payload.turnNumber,
      content: '',
      isStreaming: true,
      createdAt: Date.now(),
    };
    return {
      currentTurnId: payload.turnId,
      currentAgent: payload.agentRole,
      currentRound: payload.roundNumber,
      turns: [...state.turns, newTurn],
      status: 'streaming',
    };
  }),

  appendToken: (payload) => set((state) => ({
    turns: state.turns.map(turn =>
      turn.turnId === payload.turnId
        ? { ...turn, content: turn.content + payload.delta }
        : turn
    ),
  })),

  completeTurn: (payload) => set((state) => ({
    currentTurnId: null,
    turns: state.turns.map(turn =>
      turn.turnId === payload.turnId
        ? { ...turn, content: payload.fullContent, isStreaming: false }
        : turn
    ),
  })),

  castVote: (payload) => set((state) => ({
    turns: state.turns.map(turn =>
      turn.turnId === payload.turnId
        ? { ...turn, vote: { value: payload.vote, reason: payload.reason } }
        : turn
    ),
  })),

  completeRound: (payload) => set((state) => {
    const summary: RoundSummary = {
      roundNumber: payload.roundNumber,
      votes: payload.votes as Partial<Record<AgentRole, Vote>>,
      consensusState: payload.consensusState as ConsensusState,
      agreeCount: payload.agreeCount,
    };
    return {
      roundSummaries: [...state.roundSummaries, summary],
    };
  }),

  appendSynthesisToken: (delta) => set((state) => ({
    synthesisContent: state.synthesisContent + delta,
    status: 'synthesizing',
  })),

  setError: (message) => set({ error: message, status: 'error' }),

  reset: () => set(initialState),
}));
