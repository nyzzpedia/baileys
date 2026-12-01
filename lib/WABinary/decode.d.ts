<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export function decompressingIfRequired(buffer: any): Promise<any>;
export function decodeDecompressedBinaryNode(buffer: any, opts: any, indexRef?: {
    index: number;
}): {
    tag: any;
    attrs: {};
    content: any;
};
export function decodeBinaryNode(buff: any): Promise<any>;
=======
import type { BinaryNode, BinaryNodeCodingOptions } from './types.js';
export declare const decompressingIfRequired: (buffer: Buffer) => Promise<Buffer<ArrayBufferLike>>;
export declare const decodeDecompressedBinaryNode: (buffer: Buffer, opts: Pick<BinaryNodeCodingOptions, "DOUBLE_BYTE_TOKENS" | "SINGLE_BYTE_TOKENS" | "TAGS">, indexRef?: {
    index: number;
}) => BinaryNode;
export declare const decodeBinaryNode: (buff: Buffer) => Promise<BinaryNode>;
>>>>>>> origin/main
