<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
/**
 * LT Hash is a summation based hash algorithm that maintains the integrity of a piece of data
 * over a series of mutations. You can add/remove mutations and it'll return a hash equal to
 * if the same series of mutations was made sequentially.
 */
export const LT_HASH_ANTI_TAMPERING: any;
=======
declare class LTHash {
    constructor(salt: string);
    add(base: Uint8Array, items: Uint8Array[]): Uint8Array;
    subtract(base: Uint8Array, items: Uint8Array[]): Uint8Array;
    subtractThenAdd(base: Uint8Array, subtractItems: Uint8Array[], addItems: Uint8Array[]): Uint8Array;
}
export declare const LT_HASH_ANTI_TAMPERING: LTHash;
>>>>>>> origin/main
