<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export function generateSenderKey(): any;
export function generateSenderKeyId(): any;
export function generateSenderSigningKey(key: any): {
    public: any;
    private: any;
};
=======
import { generateKeyPair } from 'libsignal/src/curve.js';
type KeyPairType = ReturnType<typeof generateKeyPair>;
export declare function generateSenderKey(): Buffer;
export declare function generateSenderKeyId(): number;
export interface SigningKeyPair {
    public: Buffer;
    private: Buffer;
}
export declare function generateSenderSigningKey(key?: KeyPairType): SigningKeyPair;
export {};
>>>>>>> origin/main
