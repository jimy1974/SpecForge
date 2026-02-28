import type { SSEEventType } from '@/types/sse';

export type Emitter = (eventType: SSEEventType, payload: unknown) => void;

export function createEmitter(controller: ReadableStreamDefaultController<Uint8Array>): Emitter {
  const encoder = new TextEncoder();

  return function emit(eventType: SSEEventType, payload: unknown) {
    const data = JSON.stringify({ type: eventType, payload, timestamp: Date.now() });
    const message = `event: ${eventType}\ndata: ${data}\n\n`;
    controller.enqueue(encoder.encode(message));
  };
}

export function formatSSEMessage(eventType: string, payload: unknown): string {
  const data = JSON.stringify({ type: eventType, payload, timestamp: Date.now() });
  return `event: ${eventType}\ndata: ${data}\n\n`;
}
