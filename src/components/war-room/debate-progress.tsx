'use client';

import { useDebateStore } from '@/stores/debate-store';
import { PERSONAS, MAX_ROUNDS, TURNS_PER_ROUND } from '@/lib/agents/personas';
import { cn } from '@/lib/utils';

export function DebateProgress() {
  const { currentRound, currentAgent, status, turns, roundSummaries } = useDebateStore();

  const totalTurns = MAX_ROUNDS * TURNS_PER_ROUND;
  const completedTurns = turns.filter(t => !t.isStreaming).length;
  const progressPct = Math.min((completedTurns / totalTurns) * 100, 100);

  if (status === 'idle') return null;

  return (
    <div className="border-t border-zinc-800 bg-zinc-950/80 backdrop-blur-sm px-4 py-3">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4">
          {/* Round pills */}
          <div className="flex gap-1.5">
            {Array.from({ length: MAX_ROUNDS }).map((_, i) => {
              const roundNum = i + 1;
              const isDone = roundSummaries.some(r => r.roundNumber === roundNum);
              const isCurrent = currentRound === roundNum;
              return (
                <div key={i} className={cn(
                  'w-2 h-2 rounded-full transition-all',
                  isDone ? 'bg-violet-500' :
                  isCurrent ? 'bg-violet-400 animate-pulse' :
                  'bg-zinc-700'
                )} />
              );
            })}
          </div>

          {/* Progress bar */}
          <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Status text */}
          <span className="text-xs text-zinc-500 shrink-0">
            {status === 'synthesizing' ? (
              <span className="text-violet-400">Generating Blueprint…</span>
            ) : status === 'complete' ? (
              <span className="text-emerald-400">Complete</span>
            ) : currentAgent ? (
              <span>{PERSONAS[currentAgent].name} is responding…</span>
            ) : (
              <span>Turn {completedTurns} / {totalTurns}</span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
