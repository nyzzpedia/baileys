<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class USyncBotProfileProtocol {
    name: string;
    getQueryElement(): {
        tag: string;
        attrs: {};
        content: {
            tag: string;
            attrs: {
                v: string;
            };
        }[];
    };
    getUserElement(user: any): {
        tag: string;
        attrs: {};
        content: {
            tag: string;
            attrs: {
                persona_id: any;
            };
        }[];
    };
    parser(node: any): {
        isDefault: boolean;
        jid: any;
        name: any;
        attributes: any;
        description: any;
        category: any;
        personaId: any;
        commandsDescription: any;
        commands: {
            name: any;
            description: any;
        }[];
        prompts: string[];
    };
=======
import type { USyncQueryProtocol } from '../../Types/USync.js';
import { type BinaryNode } from '../../WABinary/index.js';
import { USyncUser } from '../USyncUser.js';
export type BotProfileCommand = {
    name: string;
    description: string;
};
export type BotProfileInfo = {
    jid: string;
    name: string;
    attributes: string;
    description: string;
    category: string;
    isDefault: boolean;
    prompts: string[];
    personaId: string;
    commands: BotProfileCommand[];
    commandsDescription: string;
};
export declare class USyncBotProfileProtocol implements USyncQueryProtocol {
    name: string;
    getQueryElement(): BinaryNode;
    getUserElement(user: USyncUser): BinaryNode;
    parser(node: BinaryNode): BotProfileInfo;
>>>>>>> origin/main
}
