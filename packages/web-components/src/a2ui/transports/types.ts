/**
 * The transport contract of A2UI v1.0 (P157, item 6; DSA-209): what carries the messages between an agent and the
 * core. The specification asks a transport for ordered delivery, framing, metadata and, for an interactive surface,
 * a return channel ("The transport contract"); this interface is that contract and nothing more.
 */
import type { A2uiCapabilities, A2uiRendererMessage } from '../core/types';

/** Metadata that travels with a message to the agent, as the specification names it (`a2uiRendererDataModel`, …). */
export type A2uiTransportMetadata = Readonly<Record<string, unknown>>;

/** What a transport delivers, in the order the agent produced it. */
export type A2uiTransportEvent =
  /** One frame that held one JSON value: the message, not yet validated; the core validates it. */
  | { readonly type: 'message'; readonly message: unknown }
  /**
   * One frame that is not JSON, or that the connection cut before its end (`truncated`). It is reported and
   * skipped, and the frames after it are still delivered.
   */
  | { readonly type: 'invalid-frame'; readonly raw: string; readonly reason: 'not-json' | 'truncated' };

export interface A2uiConnectOptions {
  /** The capabilities of the renderer (`A2uiCore.capabilities()`), sent to the agent as `a2uiRendererCapabilities`. */
  readonly capabilities: A2uiCapabilities;
  /** Aborting it closes the connection, as `close()` does. */
  readonly signal?: AbortSignal;
}

/** Why a connection failed. A connection that ends normally, or that `close()` ended, is not a failure. */
export type A2uiTransportFailure = 'dropped' | 'timeout' | 'refused';

export class A2uiTransportError extends Error {
  override readonly name = 'A2uiTransportError';
  constructor(
    readonly reason: A2uiTransportFailure,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
  }
}

/**
 * One connection to one agent. The credentials of a transport (headers, cookies, tokens) are given when it is
 * created and stay inside it: nothing the transport delivers or sends carries them, so they never reach the core.
 */
export interface A2uiTransport {
  /**
   * Opens the connection. The events arrive in order; the next one is read only when the one before was taken,
   * so a slow consumer slows the reading (back pressure). The iteration ends when the agent ends the session or
   * `close()` is called, not when one response of a request-response transport ends; it throws an
   * `A2uiTransportError` when the connection fails. A transport is connected once.
   */
  connect(options: A2uiConnectOptions): AsyncIterable<A2uiTransportEvent>;
  /** Sends a renderer to agent message with its metadata. Rejects when the transport is not open. */
  send(message: A2uiRendererMessage, metadata?: A2uiTransportMetadata): Promise<void>;
  /** Ends the connection and the iteration of `connect`. Calling it again does nothing. */
  close(): void;
}
