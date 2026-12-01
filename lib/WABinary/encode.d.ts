<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export function encodeBinaryNode(node: any, opts?: typeof constants, buffer?: number[]): any;
import * as constants from './constants.js';
=======
import type { BinaryNode, BinaryNodeCodingOptions } from './types.js';
export declare const encodeBinaryNode: (node: BinaryNode, opts?: Pick<BinaryNodeCodingOptions, "TAGS" | "TOKEN_MAP">, buffer?: number[]) => Buffer;
>>>>>>> origin/main
