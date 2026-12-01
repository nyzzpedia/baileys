<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class SenderKeyName {
    constructor(groupId: any, sender: any);
    groupId: any;
    sender: any;
    getGroupId(): any;
    getSender(): any;
    serialize(): string;
    toString(): string;
    equals(other: any): boolean;
    hashCode(): number;
}
=======
interface Sender {
    id: string;
    deviceId: number;
    toString(): string;
}
export declare class SenderKeyName {
    private readonly groupId;
    private readonly sender;
    constructor(groupId: string, sender: Sender);
    getGroupId(): string;
    getSender(): Sender;
    serialize(): string;
    toString(): string;
    equals(other: SenderKeyName | null): boolean;
    hashCode(): number;
}
export {};
>>>>>>> origin/main
