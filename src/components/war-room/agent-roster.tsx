'use client';

import { AgentAvatar } from '@/components/shared/agent-avatar';
import { PERSONAS, AGENT_ORDER } from '@/lib/agents/personas';
import { useDebateStore } from '@/stores/debate-store';
import { cn } from '@/lib/utils';
import type { AgentRole, RoundSummary } from '@/types/agents';

export function AgentRoster() {
  const { currentAgent, status, turns, roundSummaries } = useDebateStore();

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3 px-1">
        Expert Panel
      </p>
      {AGENT_ORDER.map(role => (
        <AgentCard
          key={role}
          role={role}
          isActive={currentAgent === role && status === 'streaming'}
          lastVote={getLastVote(role, roundSummaries)}
          turnCount={turns.filter(t => t.agentRole === role).length}
        />
      ))}
    </div>
  );
}

function getLastVote(role: AgentRole, summaries: RoundSummary[]) {
  for (let i = summaries.length - 1; i >= 0; i--) {
    const vote = summaries[i].votes[role];
    if (vote) return vote.value;
  }
  return null;
}

interface AgentCardProps {
  role: AgentRole;
  isActive: boolean;
  lastVote: 'agree' | 'disagree' | 'abstain' | null;
  turnCount: number;
}

const VOTE_DOT: Record<string, string> = {
  agree: 'bg-emerald-400',
  disagree: 'bg-red-400',
  abstain: 'bg-amber-400',
};

function AgentCard({ role, isActive, lastVote, turnCount }: AgentCardProps) {
  const persona = PERSONAS[role];

  return (
    <div className={cn(
      'rounded-lg border px-3 py-2.5 transition-all duration-200',
      isActive
        ? `border-${persona.color}-500/50 bg-${persona.color}-500/5`
        : 'border-zinc-800 bg-zinc-900/40'
    )}>
      <div className="flex items-center gap-2.5">
        <AgentAvatar role={role} size="sm" pulse={isActive} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-white">{persona.name}</span>
            {isActive && (
              <span className={cn('text-xs', persona.textColor)}>speaking…</span>
            )}
          </div>
          <span className="text-xs text-zinc-500">{persona.title}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {lastVote && (
            <span className={cn('w-2 h-2 rounded-full', VOTE_DOT[lastVote])} title={lastVote} />
          )}
          {turnCount > 0 && (
            <span className="text-xs text-zinc-600">{turnCount}</span>
          )}
        </div>
      </div>
    </div>
  );
}
