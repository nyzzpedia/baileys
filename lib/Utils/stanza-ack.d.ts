<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
=======
import type { BinaryNode } from '../WABinary/index.js';
>>>>>>> origin/main
/**
 * Builds an ACK stanza for a received node.
 * Pure function -- no I/O, no side effects.
 *
 * Mirrors WhatsApp Web's ACK construction:
 * - WAWebHandleMsgSendAck.sendAck / sendNack
 * - WAWebCreateNackFromStanza.createNackFromStanza
 */
<<<<<<< HEAD
export function buildAckStanza(node: any, errorCode: any, meId: any): {
    tag: string;
    attrs: {
        id: any;
        to: any;
        class: any;
    };
};
=======
export declare function buildAckStanza(node: BinaryNode, errorCode?: number, meId?: string): BinaryNode;
>>>>>>> origin/main
