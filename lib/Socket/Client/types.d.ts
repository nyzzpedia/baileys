<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class AbstractSocketClient {
    constructor(url: any, config: any);
    url: any;
    config: any;
=======
import { EventEmitter } from 'events';
import { URL } from 'url';
import type { SocketConfig } from '../../Types/index.js';
export declare abstract class AbstractSocketClient extends EventEmitter {
    url: URL;
    config: SocketConfig;
    abstract get isOpen(): boolean;
    abstract get isClosed(): boolean;
    abstract get isClosing(): boolean;
    abstract get isConnecting(): boolean;
    constructor(url: URL, config: SocketConfig);
    abstract connect(): void;
    abstract close(): void;
    abstract send(str: Uint8Array | string, cb?: (err?: Error) => void): boolean;
>>>>>>> origin/main
}
