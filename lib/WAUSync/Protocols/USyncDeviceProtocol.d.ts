<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class USyncDeviceProtocol {
    name: string;
    getQueryElement(): {
        tag: string;
        attrs: {
            version: string;
        };
    };
    getUserElement(): null;
    parser(node: any): {
        deviceList: {
            id: number;
            keyIndex: number;
            isHosted: boolean;
        }[];
        keyIndex: {
            timestamp: number;
            signedKeyIndex: any;
            expectedTimestamp: number | undefined;
        } | undefined;
    };
=======
import type { USyncQueryProtocol } from '../../Types/USync.js';
import { type BinaryNode } from '../../WABinary/index.js';
export type KeyIndexData = {
    timestamp: number;
    signedKeyIndex?: Uint8Array;
    expectedTimestamp?: number;
};
export type DeviceListData = {
    id: number;
    keyIndex?: number;
    isHosted?: boolean;
};
export type ParsedDeviceInfo = {
    deviceList?: DeviceListData[];
    keyIndex?: KeyIndexData;
};
export declare class USyncDeviceProtocol implements USyncQueryProtocol {
    name: string;
    getQueryElement(): BinaryNode;
    getUserElement(): BinaryNode | null;
    parser(node: BinaryNode): ParsedDeviceInfo;
>>>>>>> origin/main
}
