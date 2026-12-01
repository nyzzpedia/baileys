<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class SenderKeyDistributionMessage extends CiphertextMessage {
    constructor(id: any, iteration: any, chainKey: any, signatureKey: any, serialized: any);
    serialized: any;
    id: any;
    iteration: any;
    chainKey: any;
    signatureKey: any;
    intsToByteHighAndLow(highValue: any, lowValue: any): number;
    serialize(): any;
    getType(): number;
    getIteration(): any;
    getChainKey(): any;
    getSignatureKey(): any;
    getId(): any;
}
import { CiphertextMessage } from './ciphertext-message.js';
=======
import { CiphertextMessage } from './ciphertext-message.js';
export declare class SenderKeyDistributionMessage extends CiphertextMessage {
    private readonly id;
    private readonly iteration;
    private readonly chainKey;
    private readonly signatureKey;
    private readonly serialized;
    constructor(id?: number | null, iteration?: number | null, chainKey?: Uint8Array | null, signatureKey?: Uint8Array | null, serialized?: Uint8Array | null);
    private intsToByteHighAndLow;
    serialize(): Uint8Array;
    getType(): number;
    getIteration(): number;
    getChainKey(): Uint8Array;
    getSignatureKey(): Uint8Array;
    getId(): number;
}
>>>>>>> origin/main
