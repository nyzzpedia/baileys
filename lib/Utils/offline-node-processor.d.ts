<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
=======
import type { BinaryNode } from '../WABinary/index.js';
export type MessageType = 'message' | 'call' | 'receipt' | 'notification';
export type OfflineNodeProcessorDeps = {
    isWsOpen: () => boolean;
    onUnexpectedError: (error: Error, msg: string) => void;
    yieldToEventLoop: () => Promise<void>;
};
>>>>>>> origin/main
/**
 * Creates a processor for offline stanza nodes that:
 * - Queues nodes for sequential processing
 * - Yields to the event loop periodically to avoid blocking
 * - Catches handler errors to prevent the processing loop from crashing
 */
<<<<<<< HEAD
export function makeOfflineNodeProcessor(nodeProcessorMap: any, deps: any, batchSize?: number): {
    enqueue: (type: any, node: any) => void;
=======
export declare function makeOfflineNodeProcessor(nodeProcessorMap: Map<MessageType, (node: BinaryNode) => Promise<void>>, deps: OfflineNodeProcessorDeps, batchSize?: number): {
    enqueue: (type: MessageType, node: BinaryNode) => void;
>>>>>>> origin/main
};
