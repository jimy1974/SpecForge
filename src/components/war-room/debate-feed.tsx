'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebateStore } from '@/stores/debate-store';
import { AgentTurnCard } from './agent-turn-card';
import { RoundDivider } from './round-divider';
import { ConsensusBanner } from './consensus-banner';
import { MAX_ROUNDS } from '@/lib/agents/personas';

export function DebateFeed() {
  const { turns, roundSummaries, status, synthesisContent } = useDebateStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new content
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length, turns[turns.length - 1]?.content?.length]);

  if (turns.length === 0 && status === 'idle') {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-3">⚡</div>
          <p className="text-zinc-400 text-sm">Starting the debate…</p>
        </div>
      </div>
    );
  }

  // Group turns by round
  const roundGroups: Record<number, typeof turns> = {};
  turns.forEach(turn => {
    if (!roundGroups[turn.roundNumber]) roundGroups[turn.roundNumber] = [];
    roundGroups[turn.roundNumber].push(turn);
  });

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
      {Object.entries(roundGroups).map(([roundStr, roundTurns]) => {
        const roundNum = parseInt(roundStr);
        const roundSummary = roundSummaries.find(r => r.roundNumber === roundNum);

        return (
          <div key={roundNum}>
            <RoundDivider roundNumber={roundNum} totalRounds={MAX_ROUNDS} />
            <div className="space-y-3 mt-3">
              {roundTurns.map(turn => (
                <AgentTurnCard key={turn.turnId} turn={turn} />
              ))}
            </div>
            {roundSummary && (
              <div className="mt-3">
                <ConsensusBanner summary={roundSummary} />
              </div>
            )}
          </div>
        );
      })}

      {/* Synthesis streaming */}
      {status === 'synthesizing' && synthesisContent && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-violet-500/20 bg-zinc-900/60 p-4 mt-4"
          >
            <p className="text-xs font-medium text-violet-400 mb-2">
              🏗️ Alex is synthesizing the Blueprint…
            </p>
            <p className="text-zinc-400 text-xs font-mono leading-relaxed line-clamp-6">
              {synthesisContent}
            </p>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Blueprint ready */}
      {status === 'complete' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center mt-4"
        >
          <div className="text-3xl mb-2">✓</div>
          <p className="font-semibold text-emerald-400 mb-1">Blueprint Complete</p>
          <p className="text-zinc-400 text-sm">Your technical blueprint is ready to view</p>
        </motion.div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
