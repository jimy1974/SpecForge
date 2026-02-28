'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { RoundSummary } from '@/types/agents';
import { PERSONAS, AGENT_ORDER } from '@/lib/agents/personas';
import { cn } from '@/lib/utils';

interface ConsensusBannerProps {
  summary: RoundSummary;
}

const VOTE_PILL = {
  agree: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  disagree: 'bg-red-500/20 text-red-400 border-red-500/30',
  abstain: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

const CONSENSUS_LABEL: Record<string, { label: string; color: string }> = {
  strong_consensus: { label: '✓ Strong Consensus', color: 'text-emerald-400' },
  consensus: { label: '✓ Consensus Reached', color: 'text-emerald-400' },
  weak_consensus: { label: '~ Weak Consensus — Continuing…', color: 'text-amber-400' },
  no_consensus: { label: '✗ No Consensus — Continuing…', color: 'text-red-400' },
  forced: { label: '⏩ Synthesis Triggered', color: 'text-violet-400' },
};

export function ConsensusBanner({ summary }: ConsensusBannerProps) {
  const consensusInfo = CONSENSUS_LABEL[summary.consensusState] ?? CONSENSUS_LABEL.no_consensus;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-zinc-700/50 bg-zinc-900/80 px-4 py-3 my-2"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <span className={cn('text-sm font-medium', consensusInfo.color)}>
            {consensusInfo.label}
          </span>
          <div className="flex items-center gap-2">
            {AGENT_ORDER.map(role => {
              const vote = summary.votes[role];
              if (!vote) return null;
              const persona = PERSONAS[role];
              return (
                <div key={role} className={cn(
                  'text-xs px-2 py-1 rounded-md border flex items-center gap-1',
                  VOTE_PILL[vote.value]
                )}>
                  <span>{persona.emoji}</span>
                  <span className="capitalize">{vote.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
