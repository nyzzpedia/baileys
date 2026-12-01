<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class SenderMessageKey {
    constructor(iteration: any, seed: any);
    iv: any;
    cipherKey: any;
    iteration: any;
    seed: any;
    getIteration(): any;
    getIv(): any;
    getCipherKey(): any;
    getSeed(): any;
=======
export declare class SenderMessageKey {
    private readonly iteration;
    private readonly iv;
    private readonly cipherKey;
    private readonly seed;
    constructor(iteration: number, seed: Uint8Array);
    getIteration(): number;
    getIv(): Uint8Array;
    getCipherKey(): Uint8Array;
    getSeed(): Uint8Array;
>>>>>>> origin/main
}
