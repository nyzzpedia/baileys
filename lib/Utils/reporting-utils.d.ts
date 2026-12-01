<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export function shouldIncludeReportingToken(message: any): boolean;
export function getMessageReportingToken(msgProtobuf: any, message: any, key: any): Promise<{
    tag: string;
    attrs: {};
    content: {
        tag: string;
        attrs: {
            v: string;
        };
        content: any;
    }[];
} | null>;
=======
import { proto } from '../../WAProto/index.js';
import type { WAMessageContent, WAMessageKey } from '../Types/index.js';
import type { BinaryNode } from '../WABinary/index.js';
export type ReportingField = {
    f: number;
    m?: boolean;
    s?: ReportingField[];
};
export declare const shouldIncludeReportingToken: (message: proto.IMessage) => boolean;
export declare const getMessageReportingToken: (msgProtobuf: Buffer, message: WAMessageContent, key: WAMessageKey) => Promise<BinaryNode | null>;
>>>>>>> origin/main
