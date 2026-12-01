<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class WebSocketClient extends AbstractSocketClient {
    constructor(...args: any[]);
    socket: any;
=======
import WebSocket from 'ws';
import { AbstractSocketClient } from './types.js';
export declare class WebSocketClient extends AbstractSocketClient {
    protected socket: WebSocket | null;
>>>>>>> origin/main
    get isOpen(): boolean;
    get isClosed(): boolean;
    get isClosing(): boolean;
    get isConnecting(): boolean;
    connect(): void;
    close(): Promise<void>;
<<<<<<< HEAD
    send(str: any, cb: any): boolean;
}
import { AbstractSocketClient } from './types.js';
=======
    send(str: string | Uint8Array, cb?: (err?: Error) => void): boolean;
}
>>>>>>> origin/main
