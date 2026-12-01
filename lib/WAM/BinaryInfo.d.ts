<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class BinaryInfo {
    constructor(options?: {});
    protocolVersion: number;
    sequence: number;
    events: any[];
    buffer: any[];
=======
import type { EventInputType } from './constants.js';
export declare class BinaryInfo {
    protocolVersion: number;
    sequence: number;
    events: EventInputType[];
    buffer: Buffer[];
    constructor(options?: Partial<BinaryInfo>);
>>>>>>> origin/main
}
