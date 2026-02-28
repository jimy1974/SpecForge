'use client';

import { useCallback, useState } from 'react';
import { useDebateStore } from '@/stores/debate-store';
import type { SSEEnvelope } from '@/types/sse';

export function useDebateStream(sessionId: string) {
  const [isConnecting, setIsConnecting] = useState(false);
  const store = useDebateStore();

  const startDebate = useCallback(async () => {
    setIsConnecting(true);
    store.initSession(sessionId);

    try {
      const response = await fetch(`/api/debate/${sessionId}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const text = await response.text();
        store.setError(`Failed to start debate: ${text}`);
        return;
      }

      setIsConnecting(false);
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Split on double newline (SSE message boundary)
        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';

        for (const part of parts) {
          const lines = part.split('\n');
          let eventType = '';
          let dataLine = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) {
              eventType = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              dataLine = line.slice(6).trim();
            }
          }

          if (!dataLine) continue;

          try {
            const envelope: SSEEnvelope = JSON.parse(dataLine);
            handleEvent(envelope, store);
          } catch {
            // Malformed SSE line — skip
          }
        }
      }
    } catch (err) {
      store.setError(String(err));
    } finally {
      setIsConnecting(false);
    }
  }, [sessionId, store]);

  return {
    isConnecting,
    startDebate,
  };
}

function handleEvent(envelope: SSEEnvelope, store: ReturnType<typeof useDebateStore.getState>) {
  const { type, payload } = envelope;

  switch (type) {
    case 'debate:started':
      store.setStatus('streaming');
      break;

    case 'debate:round_start': {
      const p = payload as { roundNumber: number };
      store.setRound(p.roundNumber);
      break;
    }

    case 'turn:start': {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      store.startTurn(payload as any);
      break;
    }

    case 'turn:token': {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      store.appendToken(payload as any);
      break;
    }

    case 'turn:complete': {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      store.completeTurn(payload as any);
      break;
    }

    case 'vote:cast': {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      store.castVote(payload as any);
      break;
    }

    case 'round:complete': {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      store.completeRound(payload as any);
      break;
    }

    case 'synthesis:started':
      store.setStatus('synthesizing');
      break;

    case 'synthesis:token': {
      const p = payload as { delta: string };
      store.appendSynthesisToken(p.delta);
      break;
    }

    case 'synthesis:complete':
      store.setStatus('complete');
      break;

    case 'debate:error': {
      const p = payload as { message: string };
      store.setError(p.message);
      break;
    }

    case 'debate:done':
      store.setStatus('complete');
      break;
  }
}
