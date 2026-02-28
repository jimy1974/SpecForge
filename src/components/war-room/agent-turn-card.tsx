'use client';

import { motion } from 'framer-motion';
import { AgentAvatar } from '@/components/shared/agent-avatar';
import { TypingIndicator } from './typing-indicator';
import { PERSONAS } from '@/lib/agents/personas';
import { stripVoteBlock } from '@/lib/agents/consensus';
import { cn } from '@/lib/utils';
import type { DebateTurn } from '@/types/agents';

interface AgentTurnCardProps {
  turn: DebateTurn;
}

const VOTE_STYLES = {
  agree: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  disagree: 'bg-red-500/15 text-red-400 border-red-500/30',
  abstain: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
};

const VOTE_ICONS = {
  agree: '✓',
  disagree: '✗',
  abstain: '⊘',
};

export function AgentTurnCard({ turn }: AgentTurnCardProps) {
  const persona = PERSONAS[turn.agentRole];
  const displayContent = stripVoteBlock(turn.content);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={cn(
        'rounded-xl border bg-zinc-900/60 backdrop-blur-sm',
        `border-${persona.color}-500/20`
      )}
    >
      {/* Header */}
      <div className={cn(
        'flex items-center justify-between px-4 py-3 border-b',
        `border-${persona.color}-500/10`
      )}>
        <div className="flex items-center gap-3">
          <AgentAvatar role={turn.agentRole} size="sm" pulse={turn.isStreaming} />
          <div>
            <span className="font-semibold text-white text-sm">{turn.agentName}</span>
            <span className={cn('ml-2 text-xs', persona.textColor)}>{persona.title}</span>
          </div>
        </div>
        <span className="text-xs text-zinc-600">
          R{turn.roundNumber} · T{turn.turnNumber}
        </span>
      </div>

      {/* Content */}
      <div className="px-4 py-3">
        {displayContent ? (
          <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
            {displayContent}
          </p>
        ) : null}
        {turn.isStreaming && <TypingIndicator />}
      </div>

      {/* Vote badge */}
      {turn.vote && !turn.isStreaming && (
        <div className={cn(
          'mx-4 mb-3 px-3 py-2 rounded-lg border text-xs flex items-start gap-2',
          VOTE_STYLES[turn.vote.value]
        )}>
          <span className="font-bold shrink-0 mt-0.5">
            {VOTE_ICONS[turn.vote.value]} {turn.vote.value.toUpperCase()}
          </span>
          <span className="text-current/80">— {turn.vote.reason}</span>
        </div>
      )}
    </motion.div>
  );
}
