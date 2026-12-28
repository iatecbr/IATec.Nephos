/**
 * JSONL framing (A2UI v1.0, "The transport contract", item 2): one JSON value per line. The decoder takes the text
 * as it arrives, in chunks that may cut a line anywhere, and gives back whole frames.
 */
import type { A2uiTransportEvent } from './types';

function frame(line: string): A2uiTransportEvent {
  try {
    const message: unknown = JSON.parse(line);
    return { type: 'message', message };
  } catch {
    return { type: 'invalid-frame', raw: line, reason: 'not-json' };
  }
}

export interface JsonlDecoder {
  /** Adds a chunk and returns the frames it completed, in order. Blank lines are not frames. */
  push(chunk: string): A2uiTransportEvent[];
  /**
   * Ends the stream. A last line with no newline is a frame when it is whole JSON, and a `truncated` frame
   * when it is not: the connection cut it.
   */
  end(): A2uiTransportEvent[];
}

export function createJsonlDecoder(): JsonlDecoder {
  let pending = '';
  return {
    push(chunk) {
      pending += chunk;
      const lines = pending.split('\n');
      pending = lines.pop() ?? '';
      return lines.map((line) => line.trim()).filter((line) => line !== '').map(frame);
    },
    end() {
      const rest = pending.trim();
      pending = '';
      if (rest === '') return [];
      const last = frame(rest);
      return last.type === 'message' ? [last] : [{ type: 'invalid-frame', raw: rest, reason: 'truncated' }];
    },
  };
}

/** One message as a JSONL line, with its newline. */
export function encodeJsonl(value: unknown): string {
  return `${JSON.stringify(value)}\n`;
}
