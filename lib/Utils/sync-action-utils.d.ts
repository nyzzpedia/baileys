<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export function processContactAction(action: any, id: any, logger: any): any[];
export function emitSyncActionResults(ev: any, results: any): void;
=======
import { proto } from '../../WAProto/index.js';
import type { BaileysEventEmitter, BaileysEventMap, Contact } from '../Types/index.js';
import type { ILogger } from './logger.js';
export type ContactsUpsertResult = {
    event: 'contacts.upsert';
    data: Contact[];
};
export type LidMappingUpdateResult = {
    event: 'lid-mapping.update';
    data: BaileysEventMap['lid-mapping.update'];
};
export type SyncActionResult = ContactsUpsertResult | LidMappingUpdateResult;
/**
 * Process contactAction and return events to emit.
 * Pure function - no side effects.
 */
export declare const processContactAction: (action: proto.SyncActionValue.IContactAction, id: string | undefined, logger?: ILogger) => SyncActionResult[];
export declare const emitSyncActionResults: (ev: BaileysEventEmitter, results: SyncActionResult[]) => void;
>>>>>>> origin/main
