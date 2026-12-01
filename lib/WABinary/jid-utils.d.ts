<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export const S_WHATSAPP_NET: "@s.whatsapp.net";
export const OFFICIAL_BIZ_JID: "16505361212@c.us";
export const SERVER_JID: "server@c.us";
export const PSA_WID: "0@c.us";
export const STORIES_JID: "status@broadcast";
export const LOCATION_BROADCAST_JID: "location@broadcast";
export const META_AI_JID: "13135550002@c.us";
export const WAJIDDomains: any;
export function getServerFromDomainType(initialServer: any, domainType: any): any;
export function jidEncode(user: any, server: any, device: any, agent: any): string;
export function jidDecode(jid: any): {
    server: any;
    user: any;
    domainType: any;
    device: number | undefined;
} | undefined;
export function areJidsSameUser(jid1: any, jid2: any): boolean;
export function isJidMetaAI(jid: any): any;
export function isPnUser(jid: any): any;
export function isLidUser(jid: any): any;
export function isJidBroadcast(jid: any): any;
export function isJidGroup(jid: any): any;
export function isJidStatusBroadcast(jid: any): boolean;
export function isJidLocationBroadcast(jid: any): boolean;
export function isJidNewsletter(jid: any): any;
export function isHostedPnUser(jid: any): any;
export function isHostedLidUser(jid: any): any;
export function isJidBot(jid: any): any;
export function jidNormalizedUser(jid: any): string;
export function transferDevice(fromJid: any, toJid: any): string;
=======
export declare const S_WHATSAPP_NET = "@s.whatsapp.net";
export declare const OFFICIAL_BIZ_JID = "16505361212@c.us";
export declare const SERVER_JID = "server@c.us";
export declare const PSA_WID = "0@c.us";
export declare const STORIES_JID = "status@broadcast";
export declare const META_AI_JID = "13135550002@c.us";
export type JidServer = 'c.us' | 'g.us' | 'broadcast' | 's.whatsapp.net' | 'call' | 'lid' | 'newsletter' | 'bot' | 'hosted' | 'hosted.lid';
export declare enum WAJIDDomains {
    WHATSAPP = 0,
    LID = 1,
    HOSTED = 128,
    HOSTED_LID = 129
}
export type JidWithDevice = {
    user: string;
    device?: number;
};
export type FullJid = JidWithDevice & {
    server: JidServer;
    domainType?: number;
};
export declare const getServerFromDomainType: (initialServer: string, domainType?: WAJIDDomains) => JidServer;
export declare const jidEncode: (user: string | number | null, server: JidServer, device?: number, agent?: number) => string;
export declare const jidDecode: (jid: string | undefined) => FullJid | undefined;
/** is the jid a user */
export declare const areJidsSameUser: (jid1: string | undefined, jid2: string | undefined) => boolean;
/** is the jid Meta AI */
export declare const isJidMetaAI: (jid: string | undefined) => boolean | undefined;
/** is the jid a PN user */
export declare const isPnUser: (jid: string | undefined) => boolean | undefined;
/** is the jid a LID */
export declare const isLidUser: (jid: string | undefined) => boolean | undefined;
/** is the jid a broadcast */
export declare const isJidBroadcast: (jid: string | undefined) => boolean | undefined;
/** is the jid a group */
export declare const isJidGroup: (jid: string | undefined) => boolean | undefined;
/** is the jid the status broadcast */
export declare const isJidStatusBroadcast: (jid: string) => jid is "status@broadcast";
/** is the jid a newsletter */
export declare const isJidNewsletter: (jid: string | undefined) => boolean | undefined;
/** is the jid a hosted PN */
export declare const isHostedPnUser: (jid: string | undefined) => boolean | undefined;
/** is the jid a hosted LID */
export declare const isHostedLidUser: (jid: string | undefined) => boolean | undefined;
export declare const isJidBot: (jid: string | undefined) => boolean | "" | undefined;
export declare const jidNormalizedUser: (jid: string | undefined) => string;
export declare const transferDevice: (fromJid: string, toJid: string) => string;

export declare const isJidUser: (jid: string | undefined) => boolean | undefined;
export declare const isJidNewsLetter: (jid: string | undefined) => boolean | undefined;
>>>>>>> origin/main
