'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useDebateStream } from '@/hooks/use-debate-stream';
import { useDebateStore } from '@/stores/debate-store';
import { DebateFeed } from './debate-feed';
import { AgentRoster } from './agent-roster';
import { DebateProgress } from './debate-progress';
import { Button } from '@/components/ui/button';

interface WarRoomShellProps {
  sessionId: string;
  ideaText: string;
  sessionStatus: string;
}

export function WarRoomShell({ sessionId, ideaText, sessionStatus }: WarRoomShellProps) {
  const { startDebate, isConnecting } = useDebateStream(sessionId);
  const { status, error } = useDebateStore();

  // Auto-start debate when the page loads if session is pending
  useEffect(() => {
    if (sessionStatus === 'pending') {
      startDebate();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const isComplete = status === 'complete' || sessionStatus === 'complete';

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Top bar */}
      <div className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm px-4 py-3 shrink-0">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-zinc-500 mb-0.5 font-medium uppercase tracking-wider">
              War Room
            </p>
            <p className="text-sm text-zinc-300 truncate">{ideaText}</p>
          </div>
          {isComplete && (
            <Link href={`/session/${sessionId}/blueprint`}>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white shrink-0">
                View Blueprint →
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden max-w-5xl mx-auto w-full">
        {/* Debate feed */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {error ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-sm">
                <div className="text-4xl mb-3">⚠️</div>
                <p className="font-semibold text-white mb-2">Something went wrong</p>
                <p className="text-zinc-400 text-sm mb-4">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => startDebate()}
                  className="border-zinc-700 text-zinc-300"
                >
                  Retry
                </Button>
              </div>
            </div>
          ) : isConnecting ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-zinc-400 text-sm">Assembling the expert panel…</p>
              </div>
            </div>
          ) : (
            <DebateFeed />
          )}
        </div>

        {/* Right sidebar — agent roster */}
        <div className="w-56 shrink-0 border-l border-zinc-800 p-4 overflow-y-auto hidden lg:block">
          <AgentRoster />
        </div>
      </div>

      {/* Bottom progress bar */}
      <div className="shrink-0">
        <DebateProgress />
      </div>
    </div>
  );
}
