/**
 * Server-sent events framing (A2UI v1.0, "The transport contract", item 2; the `text/event-stream` format of the HTML
 * standard): an event is its `data:` lines, joined by a newline, ended by a blank line, and its data is one JSON
 * value. Comments and the `event`, `id` and `retry` fields are read and ignored: `retry` and `id` serve the
 * reconnection of `EventSource`, which the rule of P157, item 6 does not use.
 */
import type { FrameDecoder } from './http';
import type { A2uiTransportEvent } from './types';

function frame(data: string): A2uiTransportEvent {
  try {
    const message: unknown = JSON.parse(data);
    return { type: 'message', message };
  } catch {
    return { type: 'invalid-frame', raw: data, reason: 'not-json' };
  }
}

export function createEventStreamDecoder(): FrameDecoder {
  let pending = '';
  let data: string[] = [];
  /** The field of one line; a blank line dispatches the event, if it has data. */
  const line = (text: string): A2uiTransportEvent | undefined => {
    if (text === '') {
      const event = data.length > 0 ? frame(data.join('\n')) : undefined;
      data = [];
      return event;
    }
    if (text.startsWith(':')) return undefined;
    const colon = text.indexOf(':');
    const field = colon === -1 ? text : text.slice(0, colon);
    const value = colon === -1 ? '' : text.slice(colon + 1).replace(/^ /, '');
    if (field === 'data') data.push(value);
    return undefined;
  };
  return {
    push(chunk) {
      pending += chunk;
      /* A chunk that ends in `\r` may be half of a `\r\n`: that `\r` waits for the next chunk. */
      const held = pending.endsWith('\r') ? '\r' : '';
      const lines = (held === '' ? pending : pending.slice(0, -1)).split(/\r\n|\r|\n/);
      pending = (lines.pop() ?? '') + held;
      return lines.map(line).filter((event): event is A2uiTransportEvent => event !== undefined);
    },
    end() {
      const rest = pending.replace(/\r$/, '');
      if (rest !== '') line(rest);
      pending = '';
      const raw = data.join('\n');
      data = [];
      /* An event with no blank line after it was cut by the connection; the standard drops it, and it is reported. */
      return raw === '' ? [] : [{ type: 'invalid-frame', raw, reason: 'truncated' }];
    },
  };
}
