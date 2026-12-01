<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
=======
import type { WAMessage } from '../Types/index.js';
import type { SignalRepositoryWithLIDStore } from '../Types/Signal.js';
import { type BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
export declare const getDecryptionJid: (sender: string, repository: SignalRepositoryWithLIDStore) => Promise<string>;
export declare const NO_MESSAGE_FOUND_ERROR_TEXT = "Message absent from node";
export declare const MISSING_KEYS_ERROR_TEXT = "Key used already or never filled";
export declare const ACCOUNT_RESTRICTED_TEXT = "Your account has been restricted";
export declare const DECRYPTION_RETRY_CONFIG: {
    maxRetries: number;
    baseDelayMs: number;
    sessionRecordErrors: string[];
};
/** NACK reason codes we send to the server (client → server) */
export declare const NACK_REASONS: {
    SenderReachoutTimelocked: number;
    ParsingError: number;
    UnrecognizedStanza: number;
    UnrecognizedStanzaClass: number;
    UnrecognizedStanzaType: number;
    InvalidProtobuf: number;
    InvalidHostedCompanionStanza: number;
    MissingMessageSecret: number;
    SignalErrorOldCounter: number;
    MessageDeletedOnPeer: number;
    UnhandledError: number;
    UnsupportedAdminRevoke: number;
    UnsupportedLIDGroup: number;
    DBOperationFailed: number;
};
/**
 * Server-side error codes returned in ack stanzas (server → client) that we
 * currently have dedicated handlers for. Extend as more handlers are added.
 * Distinct from the client-side NackReason enum (WAWebCreateNackFromStanza).
 */
export declare const SERVER_ERROR_CODES: {
    /**
     * 1:1 message missing privacy token (tctoken). Usually means the account is
     * restricted: WhatsApp blocks starting new chats but preserves existing ones,
     * since established chats already carry a tctoken.
     */
    readonly MessageAccountRestriction: "463";
    /** Stanza validation failure (SMAX_INVALID) — likely stale device session */
    readonly SmaxInvalid: "479";
};
export declare const extractAddressingContext: (stanza: BinaryNode) => {
    addressingMode: string;
    senderAlt: string | undefined;
    recipientAlt: string | undefined;
};
>>>>>>> origin/main
/**
 * Decode the received node as a message.
 * @note this will only parse the message, not decrypt it
 */
<<<<<<< HEAD
export function decodeMessageNode(stanza: any, meId: any, meLid: any): {
    fullMessage: {
        key: {
            server_id?: any;
            remoteJid: any;
            remoteJidAlt: any;
            remoteJidUsername: any;
            fromMe: boolean;
            id: any;
            participant: any;
            participantAlt: any;
            participantUsername: any;
            addressingMode: any;
        };
        category: any;
        messageTimestamp: number;
        pushName: any;
        broadcast: any;
    };
    author: any;
    sender: any;
};
export function getDecryptionJid(sender: any, repository: any): Promise<any>;
export function extractNewsletterMessageMeta(stanza: any): {
    adminProfile?: {
        id?: string;
        name?: string;
        pictureId?: string;
        pictureDirectPath?: string;
    };
    paidPartnership?: boolean;
    aiContent?: boolean;
    editTimestamp?: number;
    originalTimestamp?: number;
} | undefined;
export const NO_MESSAGE_FOUND_ERROR_TEXT: "Message absent from node";
export const MISSING_KEYS_ERROR_TEXT: "Key used already or never filled";
export const ACCOUNT_RESTRICTED_TEXT: "Your account has been restricted";
export namespace DECRYPTION_RETRY_CONFIG {
    let maxRetries: number;
    let baseDelayMs: number;
    let sessionRecordErrors: string[];
}
export namespace NACK_REASONS {
    let StaleGroupAddressingMode: number;
    let SenderReachoutTimelocked: number;
    let NewChatMessagesCapped: number;
    let ParsingError: number;
    let UnrecognizedStanza: number;
    let UnrecognizedStanzaClass: number;
    let UnrecognizedStanzaType: number;
    let InvalidProtobuf: number;
    let InvalidHostedCompanionStanza: number;
    let MissingMessageSecret: number;
    let SignalErrorOldCounter: number;
    let MessageDeletedOnPeer: number;
    let UnhandledError: number;
    let UnsupportedAdminRevoke: number;
    let UnsupportedLIDGroup: number;
    let DBOperationFailed: number;
}
export namespace SERVER_ERROR_CODES {
    let MessageAccountRestriction: string;
    let SmaxInvalid: string;
    let NewChatMessagesCapped: string;
}
export const RETRYABLE_ACK_CODES: Set<string>;
export function extractAddressingContext(stanza: any): {
    addressingMode: any;
    senderAlt: any;
    recipientAlt: any;
};
export function decryptMessageNode(stanza: any, meId: any, meLid: any, repository: any, logger: any): {
    fullMessage: {
        key: {
            server_id?: any;
            remoteJid: any;
            remoteJidAlt: any;
            remoteJidUsername: any;
            fromMe: boolean;
            id: any;
            participant: any;
            participantAlt: any;
            participantUsername: any;
            addressingMode: any;
        };
        category: any;
        messageTimestamp: number;
        pushName: any;
        broadcast: any;
    };
    category: any;
    author: any;
=======
export declare function decodeMessageNode(stanza: BinaryNode, meId: string, meLid: string): {
    fullMessage: WAMessage;
    author: string;
    sender: string;
};
export declare const decryptMessageNode: (stanza: BinaryNode, meId: string, meLid: string, repository: SignalRepositoryWithLIDStore, logger: ILogger) => {
    fullMessage: WAMessage;
    category: string | undefined;
    author: string;
>>>>>>> origin/main
    decrypt(): Promise<void>;
};
