<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class GroupCipher {
    constructor(senderKeyStore: any, senderKeyName: any);
    senderKeyStore: any;
    senderKeyName: any;
    encrypt(paddedPlaintext: any): Promise<any>;
    decrypt(senderKeyMessageBytes: any): Promise<any>;
    getSenderKey(senderKeyState: any, iteration: any): any;
    getPlainText(iv: any, key: any, ciphertext: any): Promise<any>;
    getCipherText(iv: any, key: any, plaintext: any): Promise<any>;
=======
import { SenderKeyName } from './sender-key-name.js';
import { SenderKeyRecord } from './sender-key-record.js';
export interface SenderKeyStore {
    loadSenderKey(senderKeyName: SenderKeyName): Promise<SenderKeyRecord>;
    storeSenderKey(senderKeyName: SenderKeyName, record: SenderKeyRecord): Promise<void>;
}
export declare class GroupCipher {
    private readonly senderKeyStore;
    private readonly senderKeyName;
    constructor(senderKeyStore: SenderKeyStore, senderKeyName: SenderKeyName);
    encrypt(paddedPlaintext: Uint8Array): Promise<Uint8Array>;
    decrypt(senderKeyMessageBytes: Uint8Array): Promise<Uint8Array>;
    private getSenderKey;
    private getPlainText;
    private getCipherText;
>>>>>>> origin/main
}
