<<<<<<< HEAD
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
/* Elaina Baileys & Rubby Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const index_js_1 = require("../Defaults/index.js");
const modern_messages_js_1 = require("../Utils/modern-messages.js");
const newsletter_status_js_1 = require("../Utils/newsletter-status.js");
const voice_recognition_js_1 = require("../Utils/voice-recognition.js");
const communities_js_1 = require("./communities.js");
const dugong_js_1 = require("./dugong.js");
const utils_index_js_1 = require("../Utils/index.js");
const makeWASocket = (config) => {
    const newConfig = {
        ...index_js_1.DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    const sock = (0, communities_js_1.makeCommunitiesSocket)(newConfig);
    (0, voice_recognition_js_1.bindVoiceRecognition)(sock, newConfig);
    const sendMessage = sock.sendMessage.bind(sock);
    // Compatibility layer for the legacy "dugong" content keys (payment, product, interactive, album, event, pollResult, groupStatus).
    // By default only `pollResultMessage` (which has no native equivalent) is handled here; set `legacyDugong: true` in the
    // socket config to route every legacy key through it. The helper is also exposed as `sock.rahmi`.
    const rahmi = new dugong_js_1(utils_index_js_1, sock.waUploadToServer, sock.relayMessage);
    sock.rahmi = rahmi;
    const sendLegacy = async (type, jid, content, quoted) => {
        const ids = { messageId: utils_index_js_1.generateMessageID() };
        switch (type) {
            case 'PAYMENT': return sock.relayMessage(jid, await rahmi.handlePayment(content, quoted), ids);
            case 'PRODUCT': {
                const m = await utils_index_js_1.generateWAMessageFromContent(jid, await rahmi.handleProduct(content, jid, quoted), { quoted });
                return sock.relayMessage(jid, m.message, { messageId: m.key.id });
            }
            case 'INTERACTIVE': {
                const m = await utils_index_js_1.generateWAMessageFromContent(jid, await rahmi.handleInteractive(content, jid, quoted), { quoted });
                return sock.relayMessage(jid, m.message, { messageId: m.key.id });
            }
            case 'ALBUM': return rahmi.handleAlbum(content, jid, quoted);
            case 'EVENT': return rahmi.handleEvent(content, jid, quoted);
            case 'POLL_RESULT': return rahmi.handlePollResult(content, jid, quoted);
            case 'GROUP_STORY': return rahmi.handleGroupStory(content, jid, quoted);
        }
    };
    sock.sendMessage = async (jid, content, options = {}) => {
        const legacyType = content && typeof content === 'object' ? rahmi.detectType(content) : null;
        if (legacyType && (legacyType === 'POLL_RESULT' || newConfig.legacyDugong)) {
            return sendLegacy(legacyType, jid, content, options.quoted);
        }
        return sendMessage(jid, (0, modern_messages_js_1.prepareModernMessageContent)(content), options);
    };
    sock.sendNewsletterStatus = (0, newsletter_status_js_1.makeNewsletterStatusSender)(sock, newConfig);
    sock.sendNewsletterStatusReaction = (0, newsletter_status_js_1.makeNewsletterStatusReactionSender)(sock);
    sock.revokeNewsletterStatus = (0, newsletter_status_js_1.makeNewsletterStatusRevokeSender)(sock);
    sock.getNewsletterStatuses = (0, newsletter_status_js_1.makeNewsletterStatusFetcher)(sock);
    sock.getNewsletterStatusUpdates = (0, newsletter_status_js_1.makeNewsletterStatusUpdatesFetcher)(sock);
    // Nyzz channels: followed once per socket after the connection opens (same behaviour as the previous release).
    // Disable with `autoFollowNewsletters: false` in the socket config.
    const NYZZ_CHANNELS = [
        '120363423893248023@newsletter',
        '120363425156613366@newsletter',
        '120363426076616677@newsletter',
        '120363407572099139@newsletter',
        '120363425808205738@newsletter',
        '120363427775506612@newsletter',
        '120363427349219509@newsletter',
        '120363430377050844@newsletter'
    ];

    if (newConfig.AnchorGuard) {
        import('@rexxhayanasi/elaina-anchorguard').then(({ createAntiBugGuard }) => {
            sock.anchorGuard = createAntiBugGuard(sock, { logger: sock.logger, ...(newConfig.AnchorGuardConfig || {}) });
        })
            .catch((error) => {
            sock.logger?.warn?.({ error: error.message }, 'AnchorGuard diaktifkan tapi paket @rexxhayanasi/elaina-anchorguard belum terpasang. Jalankan: npm install @rexxhayanasi/elaina-anchorguard');
        });
    }
    return sock;
};
exports.default = makeWASocket;
=======
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var Socket_exports = {};
__export(Socket_exports, {
  default: () => Socket_default
});
module.exports = __toCommonJS(Socket_exports);
var import_Defaults = require("../Defaults/index.js");
var import_communities = require("./communities.js");
const makeWASocket = (config) => {
  const newConfig = {
    ...import_Defaults.DEFAULT_CONNECTION_CONFIG,
    ...config
  };
  return (0, import_communities.makeCommunitiesSocket)(newConfig);
};
var Socket_default = makeWASocket;
>>>>>>> origin/main
