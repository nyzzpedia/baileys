<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.decryptMessageNode = exports.extractAddressingContext = exports.RETRYABLE_ACK_CODES = exports.SERVER_ERROR_CODES = exports.NACK_REASONS = exports.DECRYPTION_RETRY_CONFIG = exports.ACCOUNT_RESTRICTED_TEXT = exports.MISSING_KEYS_ERROR_TEXT = exports.NO_MESSAGE_FOUND_ERROR_TEXT = exports.getDecryptionJid = exports.extractNewsletterMessageMeta = void 0;
exports.decodeMessageNode = decodeMessageNode;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const boom_1 = require("@hapi/boom");
const index_js_1 = require("../../WAProto/index.js");
const index_js_2 = require("../WABinary/index.js");
const generics_js_1 = require("./generics.js");
const findChildByTag = (node, tag) => {
    if (!node || !Array.isArray(node.content)) {
        return undefined;
    }
    return node.content.find(child => child?.tag === tag);
};
const readIntAttr = (attrs, key) => {
    const raw = attrs?.[key];
    if (raw === undefined || raw === null || raw === '') {
        return undefined;
    }
    const parsed = Number.parseInt(String(raw), 10);
    return Number.isFinite(parsed) ? parsed : undefined;
};
const extractNewsletterMessageMeta = (stanza) => {
    const meta = findChildByTag(stanza, 'meta');
    if (!meta) {
        return undefined;
    }
    const result = {};
    const adminProfile = findChildByTag(meta, 'admin_profile');
    if (adminProfile) {
        const name = findChildByTag(adminProfile, 'name');
        const picture = findChildByTag(adminProfile, 'picture');
        const content = name?.content;
        result.adminProfile = {
            id: adminProfile.attrs?.id,
            name: typeof content === 'string'
                ? content
                : content instanceof Uint8Array
                    ? Buffer.from(content).toString('utf-8')
                    : undefined,
            pictureId: picture?.attrs?.id,
            pictureDirectPath: picture?.attrs?.direct_path
        };
    }
    if (findChildByTag(meta, 'paid_partnership')) {
        result.paidPartnership = true;
    }
    if (findChildByTag(meta, 'ai_content')) {
        result.aiContent = true;
    }
    const editTimestamp = readIntAttr(meta.attrs, 'msg_edit_t');
    if (editTimestamp !== undefined) {
        result.editTimestamp = editTimestamp;
    }
    const originalTimestamp = readIntAttr(meta.attrs, 'original_msg_t');
    if (originalTimestamp !== undefined) {
        result.originalTimestamp = originalTimestamp;
    }
    return Object.keys(result).length ? result : undefined;
};
exports.extractNewsletterMessageMeta = extractNewsletterMessageMeta;
const getDecryptionJid = async (sender, repository) => {
    if ((0, index_js_2.isLidUser)(sender) || (0, index_js_2.isHostedLidUser)(sender)) {
        return sender;
    }
    const mapped = await repository.lidMapping.getLIDForPN(sender);
    return mapped || sender;
};
exports.getDecryptionJid = getDecryptionJid;
const storeMappingFromEnvelope = async (stanza, sender, repository, decryptionJid, logger) => {
    const { senderAlt } = (0, exports.extractAddressingContext)(stanza);
    if (senderAlt && (0, index_js_2.isLidUser)(senderAlt) && (0, index_js_2.isPnUser)(sender) && decryptionJid === sender) {
        try {
            await repository.lidMapping.storeLIDPNMappings([{ lid: senderAlt, pn: sender }]);
            await repository.migrateSession(sender, senderAlt);
            logger.debug({ sender, senderAlt }, 'Stored LID mapping from envelope');
        }
        catch (error) {
            logger.warn({ sender, senderAlt, error }, 'Failed to store LID mapping');
        }
    }
};
exports.NO_MESSAGE_FOUND_ERROR_TEXT = 'Message absent from node';
exports.MISSING_KEYS_ERROR_TEXT = 'Key used already or never filled';
exports.ACCOUNT_RESTRICTED_TEXT = 'Your account has been restricted';
exports.DECRYPTION_RETRY_CONFIG = {
    maxRetries: 3,
    baseDelayMs: 100,
    sessionRecordErrors: [
        'No session record',
        'SessionError: No session record',
        'Bad MAC',
        'Invalid MAC',
        'No matching sessions',
        'No open session',
        'No sessions available',
        'Chain closed',
        'Over 2000 messages into the future',
        'Message counter',
        'UntrustedIdentityKeyError'
    ]
};
exports.NACK_REASONS = {
    StaleGroupAddressingMode: 421,
    SenderReachoutTimelocked: 463,
    NewChatMessagesCapped: 475,
    ParsingError: 487,
    UnrecognizedStanza: 488,
    UnrecognizedStanzaClass: 489,
    UnrecognizedStanzaType: 490,
    InvalidProtobuf: 491,
    InvalidHostedCompanionStanza: 493,
    MissingMessageSecret: 495,
    SignalErrorOldCounter: 496,
    MessageDeletedOnPeer: 499,
    UnhandledError: 500,
    UnsupportedAdminRevoke: 550,
    UnsupportedLIDGroup: 551,
    DBOperationFailed: 552
};
exports.SERVER_ERROR_CODES = {
    MessageAccountRestriction: '463',
    SmaxInvalid: '479',
    NewChatMessagesCapped: '475'
};
exports.RETRYABLE_ACK_CODES = new Set(['408', '429', '500', '503']);
const extractAddressingContext = (stanza) => {
    let senderAlt;
    let recipientAlt;
    const sender = stanza.attrs.participant || stanza.attrs.from;
    const addressingMode = stanza.attrs.addressing_mode || (sender?.endsWith('lid') ? 'lid' : 'pn');
    if (addressingMode === 'lid') {
        senderAlt = stanza.attrs.participant_pn || stanza.attrs.sender_pn || stanza.attrs.peer_recipient_pn;
        recipientAlt = stanza.attrs.recipient_pn;
    }
    else {
        senderAlt = stanza.attrs.participant_lid || stanza.attrs.sender_lid || stanza.attrs.peer_recipient_lid;
        recipientAlt = stanza.attrs.recipient_lid;
    }
    return {
        addressingMode,
        senderAlt,
        recipientAlt
    };
};
exports.extractAddressingContext = extractAddressingContext;
function decodeMessageNode(stanza, meId, meLid) {
    let msgType;
    let chatId;
    let author;
    let fromMe = false;
    const msgId = stanza.attrs.id;
    const from = stanza.attrs.from;
    const participant = stanza.attrs.participant;
    const recipient = stanza.attrs.recipient;
    if (!msgId) {
        throw new boom_1.Boom('Invalid message stanza: missing id attribute', { data: stanza });
    }
    if (!from) {
        throw new boom_1.Boom('Invalid message stanza: missing from attribute', { data: stanza });
    }
    const addressingContext = (0, exports.extractAddressingContext)(stanza);
    const isMe = (jid) => (0, index_js_2.areJidsSameUser)(jid, meId);
    const isMeLid = (jid) => (0, index_js_2.areJidsSameUser)(jid, meLid);
    if ((0, index_js_2.isPnUser)(from) || (0, index_js_2.isLidUser)(from) || (0, index_js_2.isHostedLidUser)(from) || (0, index_js_2.isHostedPnUser)(from)) {
        if (recipient && !(0, index_js_2.isJidMetaAI)(recipient)) {
            if (!isMe(from) && !isMeLid(from)) {
                throw new boom_1.Boom('receipient present, but msg not from me', { data: stanza });
            }
            if (isMe(from) || isMeLid(from)) {
                fromMe = true;
            }
            chatId = recipient;
        }
        else {
            if (isMe(from) || isMeLid(from)) {
                fromMe = true;
            }
            chatId = from;
        }
        msgType = 'chat';
        author = from;
    }
    else if ((0, index_js_2.isJidGroup)(from)) {
        if (!participant) {
            throw new boom_1.Boom('No participant in group message');
        }
        if (isMe(participant) || isMeLid(participant)) {
            fromMe = true;
        }
        msgType = 'group';
        author = participant;
        chatId = from;
    }
    else if ((0, index_js_2.isJidBroadcast)(from)) {
        if (!participant) {
            throw new boom_1.Boom('No participant in group message');
        }
        const isParticipantMe = isMe(participant);
        if ((0, index_js_2.isJidStatusBroadcast)(from)) {
            msgType = isParticipantMe ? 'direct_peer_status' : 'other_status';
        }
        else {
            msgType = isParticipantMe ? 'peer_broadcast' : 'other_broadcast';
        }
        fromMe = isParticipantMe;
        chatId = from;
        author = participant;
    }
    else if ((0, index_js_2.isJidNewsletter)(from)) {
        msgType = 'newsletter';
        chatId = from;
        author = from;
        if (isMe(from) || isMeLid(from)) {
            fromMe = true;
        }
    }
    else {
        throw new boom_1.Boom('Unknown message type', { data: stanza });
    }
    const pushname = stanza?.attrs?.notify;
    const key = {
        remoteJid: chatId,
        remoteJidAlt: !(0, index_js_2.isJidGroup)(chatId) ? addressingContext.senderAlt : undefined,
        remoteJidUsername: !(0, index_js_2.isJidGroup)(chatId)
            ? stanza.attrs.peer_recipient_username || stanza.attrs.recipient_username
            : undefined,
        fromMe,
        id: msgId,
        participant,
        participantAlt: (0, index_js_2.isJidGroup)(chatId) ? addressingContext.senderAlt : undefined,
        participantUsername: stanza.attrs.participant ? stanza.attrs.participant_username : undefined,
        addressingMode: addressingContext.addressingMode,
        ...(msgType === 'newsletter' && stanza.attrs.server_id ? { server_id: stanza.attrs.server_id } : {})
    };
    const fullMessage = {
        key,
        category: stanza.attrs.category,
        messageTimestamp: +stanza.attrs.t,
        pushName: pushname,
        broadcast: (0, index_js_2.isJidBroadcast)(from)
    };
    if (msgType === 'newsletter') {
        const meta = (0, exports.extractNewsletterMessageMeta)(stanza);
        if (meta) {
            fullMessage.newsletterMeta = meta;
            if (meta.adminProfile?.name) {
                fullMessage.pushName = fullMessage.pushName || meta.adminProfile.name;
            }
        }
        if (stanza.attrs.is_sender === 'true') {
            fullMessage.key.fromMe = true;
            fullMessage.key.isNewsletterSender = true;
        }
    }
    if (key.fromMe) {
        fullMessage.status = index_js_1.proto.WebMessageInfo.Status.SERVER_ACK;
    }
    return {
        fullMessage,
        author,
        sender: msgType === 'chat' ? author : chatId
    };
}
const decryptMessageNode = (stanza, meId, meLid, repository, logger) => {
    const { fullMessage, author, sender } = decodeMessageNode(stanza, meId, meLid);
    return {
        fullMessage,
        category: stanza.attrs.category,
        author,
        async decrypt() {
            let decryptables = 0;
            if (Array.isArray(stanza.content)) {
                for (const { tag, attrs, content } of stanza.content) {
                    if (tag === 'verified_name' && content instanceof Uint8Array) {
                        try {
                            const cert = index_js_1.proto.VerifiedNameCertificate.decode(content);
                            const details = index_js_1.proto.VerifiedNameCertificate.Details.decode(cert.details);
                            fullMessage.verifiedBizName = details.verifiedName;
                        }
                        catch (err) {
                            logger?.warn?.({ err, key: fullMessage.key }, 'could not read the verified business name, leaving it unset');
                        }
                    }
                    if (tag === 'unavailable' && attrs.type === 'view_once') {
                        fullMessage.key.isViewOnce = true;
                    }
                    if (attrs.count && tag === 'enc') {
                        fullMessage.retryCount = Number(attrs.count);
                    }
                    if (tag !== 'enc' && tag !== 'plaintext') {
                        continue;
                    }
                    if (!(content instanceof Uint8Array)) {
                        continue;
                    }
                    decryptables += 1;
                    let msgBuffer;
                    const decryptionJid = await (0, exports.getDecryptionJid)(author, repository);
                    if (tag !== 'plaintext') {
                        await storeMappingFromEnvelope(stanza, author, repository, decryptionJid, logger);
                    }
                    try {
                        const e2eType = tag === 'plaintext' ? 'plaintext' : attrs.type;
                        switch (e2eType) {
                            case 'skmsg':
                                msgBuffer = await repository.decryptGroupMessage({
                                    group: sender,
                                    authorJid: author,
                                    msg: content
                                });
                                break;
                            case 'pkmsg':
                            case 'msg':
                                msgBuffer = await repository.decryptMessage({
                                    jid: decryptionJid,
                                    type: e2eType,
                                    ciphertext: content
                                });
                                break;
                            case 'plaintext':
                                msgBuffer = content;
                                break;
                            default:
                                throw new Error(`Unknown e2e type: ${e2eType}`);
                        }
                        let msg = index_js_1.proto.Message.decode(e2eType !== 'plaintext' ? (0, generics_js_1.unpadRandomMax16)(msgBuffer) : msgBuffer);
                        msg = msg.deviceSentMessage?.message || msg;
                        if (msg.senderKeyDistributionMessage) {
                            try {
                                await repository.processSenderKeyDistributionMessage({
                                    authorJid: author,
                                    item: msg.senderKeyDistributionMessage
                                });
                            }
                            catch (err) {
                                logger.error({ key: fullMessage.key, err }, 'failed to process sender key distribution message');
                            }
                        }
                        if (fullMessage.message) {
                            Object.assign(fullMessage.message, msg);
                        }
                        else {
                            fullMessage.message = msg;
                        }
                    }
                    catch (err) {
                        const isSessionErr = isSessionRecordError(err);
                        const e2eType = tag === 'plaintext' ? 'plaintext' : attrs.type;
                        if (isSessionErr && e2eType !== 'skmsg') {
                            try {
                                const targetsToDelete = new Set([decryptionJid, author].filter(Boolean));
                                await repository.deleteSession(Array.from(targetsToDelete));
                                logger?.info?.({ targets: Array.from(targetsToDelete), err: err?.message }, 'cleared corrupted session on decryption error');
                            }
                            catch (delErr) {
                                logger?.warn?.({ delErr }, 'failed to delete corrupted session on decryption error');
                            }
                        }
                        const errorContext = {
                            key: fullMessage.key,
                            err,
                            messageType: e2eType,
                            sender,
                            author,
                            isSessionRecordError: isSessionErr
                        };
                        logger.error(errorContext, 'failed to decrypt message');
                        fullMessage.messageStubType = index_js_1.proto.WebMessageInfo.StubType.CIPHERTEXT;
                        fullMessage.messageStubParameters = [err.message.toString()];
                    }
                }
            }
            if (!decryptables && !fullMessage.key?.isViewOnce) {
                fullMessage.messageStubType = index_js_1.proto.WebMessageInfo.StubType.CIPHERTEXT;
                fullMessage.messageStubParameters = [exports.NO_MESSAGE_FOUND_ERROR_TEXT];
            }
        }
    };
};
exports.decryptMessageNode = decryptMessageNode;
function isSessionRecordError(error) {
    const errorMessage = error?.message || error?.toString() || '';
    return exports.DECRYPTION_RETRY_CONFIG.sessionRecordErrors.some(errorPattern => errorMessage.includes(errorPattern));
}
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
var decode_wa_message_exports = {};
__export(decode_wa_message_exports, {
  ACCOUNT_RESTRICTED_TEXT: () => ACCOUNT_RESTRICTED_TEXT,
  DECRYPTION_RETRY_CONFIG: () => DECRYPTION_RETRY_CONFIG,
  MISSING_KEYS_ERROR_TEXT: () => MISSING_KEYS_ERROR_TEXT,
  NACK_REASONS: () => NACK_REASONS,
  NO_MESSAGE_FOUND_ERROR_TEXT: () => NO_MESSAGE_FOUND_ERROR_TEXT,
  SERVER_ERROR_CODES: () => SERVER_ERROR_CODES,
  decodeMessageNode: () => decodeMessageNode,
  decryptMessageNode: () => decryptMessageNode,
  extractAddressingContext: () => extractAddressingContext,
  getDecryptionJid: () => getDecryptionJid
});
module.exports = __toCommonJS(decode_wa_message_exports);
var import_boom = require("@hapi/boom");
var import_WAProto = require("../../WAProto/index.js");
var import_WABinary = require("../WABinary/index.js");
var import_generics = require("./generics.js");
const getDecryptionJid = async (sender, repository) => {
  if ((0, import_WABinary.isLidUser)(sender) || (0, import_WABinary.isHostedLidUser)(sender)) {
    return sender;
  }
  const mapped = await repository.lidMapping.getLIDForPN(sender);
  return mapped || sender;
};
const storeMappingFromEnvelope = async (stanza, sender, repository, decryptionJid, logger) => {
  const { senderAlt } = extractAddressingContext(stanza);
  if (senderAlt && (0, import_WABinary.isLidUser)(senderAlt) && (0, import_WABinary.isPnUser)(sender) && decryptionJid === sender) {
    try {
      await repository.lidMapping.storeLIDPNMappings([{ lid: senderAlt, pn: sender }]);
      await repository.migrateSession(sender, senderAlt);
      logger.debug({ sender, senderAlt }, "Stored LID mapping from envelope");
    } catch (error) {
      logger.warn({ sender, senderAlt, error }, "Failed to store LID mapping");
    }
  }
};
const NO_MESSAGE_FOUND_ERROR_TEXT = "Message absent from node";
const MISSING_KEYS_ERROR_TEXT = "Key used already or never filled";
const ACCOUNT_RESTRICTED_TEXT = "Your account has been restricted";
const DECRYPTION_RETRY_CONFIG = {
  maxRetries: 3,
  baseDelayMs: 100,
  sessionRecordErrors: ["No session record", "SessionError: No session record"]
};
const NACK_REASONS = {
  SenderReachoutTimelocked: 463,
  ParsingError: 487,
  UnrecognizedStanza: 488,
  UnrecognizedStanzaClass: 489,
  UnrecognizedStanzaType: 490,
  InvalidProtobuf: 491,
  InvalidHostedCompanionStanza: 493,
  MissingMessageSecret: 495,
  SignalErrorOldCounter: 496,
  MessageDeletedOnPeer: 499,
  UnhandledError: 500,
  UnsupportedAdminRevoke: 550,
  UnsupportedLIDGroup: 551,
  DBOperationFailed: 552
};
const SERVER_ERROR_CODES = {
  /**
   * 1:1 message missing privacy token (tctoken). Usually means the account is
   * restricted: WhatsApp blocks starting new chats but preserves existing ones,
   * since established chats already carry a tctoken.
   */
  MessageAccountRestriction: "463",
  /** Stanza validation failure (SMAX_INVALID) — likely stale device session */
  SmaxInvalid: "479"
};
const extractAddressingContext = (stanza) => {
  let senderAlt;
  let recipientAlt;
  const sender = stanza.attrs.participant || stanza.attrs.from;
  const addressingMode = stanza.attrs.addressing_mode || (sender?.endsWith("lid") ? "lid" : "pn");
  if (addressingMode === "lid") {
    senderAlt = stanza.attrs.participant_pn || stanza.attrs.sender_pn || stanza.attrs.peer_recipient_pn;
    recipientAlt = stanza.attrs.recipient_pn;
  } else {
    senderAlt = stanza.attrs.participant_lid || stanza.attrs.sender_lid || stanza.attrs.peer_recipient_lid;
    recipientAlt = stanza.attrs.recipient_lid;
  }
  return {
    addressingMode,
    senderAlt,
    recipientAlt
  };
};
function decodeMessageNode(stanza, meId, meLid) {
  let msgType;
  let chatId;
  let author;
  let fromMe = false;
  const msgId = stanza.attrs.id;
  const from = stanza.attrs.from;
  const participant = stanza.attrs.participant;
  const recipient = stanza.attrs.recipient;
  if (!msgId) {
    throw new import_boom.Boom("Invalid message stanza: missing id attribute", { data: stanza });
  }
  if (!from) {
    throw new import_boom.Boom("Invalid message stanza: missing from attribute", { data: stanza });
  }
  const addressingContext = extractAddressingContext(stanza);
  const isMe = (jid) => (0, import_WABinary.areJidsSameUser)(jid, meId);
  const isMeLid = (jid) => (0, import_WABinary.areJidsSameUser)(jid, meLid);
  if ((0, import_WABinary.isPnUser)(from) || (0, import_WABinary.isLidUser)(from) || (0, import_WABinary.isHostedLidUser)(from) || (0, import_WABinary.isHostedPnUser)(from)) {
    if (recipient && !(0, import_WABinary.isJidMetaAI)(recipient)) {
      if (!isMe(from) && !isMeLid(from)) {
        throw new import_boom.Boom("receipient present, but msg not from me", { data: stanza });
      }
      if (isMe(from) || isMeLid(from)) {
        fromMe = true;
      }
      chatId = recipient;
    } else {
      if (isMe(from) || isMeLid(from)) {
        fromMe = true;
      }
      chatId = from;
    }
    msgType = "chat";
    author = from;
  } else if ((0, import_WABinary.isJidGroup)(from)) {
    if (!participant) {
      throw new import_boom.Boom("No participant in group message");
    }
    if (isMe(participant) || isMeLid(participant)) {
      fromMe = true;
    }
    msgType = "group";
    author = participant;
    chatId = from;
  } else if ((0, import_WABinary.isJidBroadcast)(from)) {
    if (!participant) {
      throw new import_boom.Boom("No participant in group message");
    }
    const isParticipantMe = isMe(participant);
    if ((0, import_WABinary.isJidStatusBroadcast)(from)) {
      msgType = isParticipantMe ? "direct_peer_status" : "other_status";
    } else {
      msgType = isParticipantMe ? "peer_broadcast" : "other_broadcast";
    }
    fromMe = isParticipantMe;
    chatId = from;
    author = participant;
  } else if ((0, import_WABinary.isJidNewsletter)(from)) {
    msgType = "newsletter";
    chatId = from;
    author = from;
    if (isMe(from) || isMeLid(from)) {
      fromMe = true;
    }
  } else {
    throw new import_boom.Boom("Unknown message type", { data: stanza });
  }
  const pushname = stanza?.attrs?.notify;
  const key = {
    remoteJid: chatId,
    remoteJidAlt: !(0, import_WABinary.isJidGroup)(chatId) ? addressingContext.senderAlt : void 0,
    remoteJidUsername: !(0, import_WABinary.isJidGroup)(chatId) ? stanza.attrs.peer_recipient_username || stanza.attrs.recipient_username : void 0,
    fromMe,
    id: msgId,
    participant,
    participantAlt: (0, import_WABinary.isJidGroup)(chatId) ? addressingContext.senderAlt : void 0,
    participantUsername: stanza.attrs.participant ? stanza.attrs.participant_username : void 0,
    addressingMode: addressingContext.addressingMode,
    ...msgType === "newsletter" && stanza.attrs.server_id ? { server_id: stanza.attrs.server_id } : {}
  };
  const fullMessage = {
    key,
    category: stanza.attrs.category,
    messageTimestamp: +stanza.attrs.t,
    pushName: pushname,
    broadcast: (0, import_WABinary.isJidBroadcast)(from)
  };
  if (key.fromMe) {
    fullMessage.status = import_WAProto.proto.WebMessageInfo.Status.SERVER_ACK;
  }
  return {
    fullMessage,
    author,
    sender: msgType === "chat" ? author : chatId
  };
}
const decryptMessageNode = (stanza, meId, meLid, repository, logger) => {
  const { fullMessage, author, sender } = decodeMessageNode(stanza, meId, meLid);
  return {
    fullMessage,
    category: stanza.attrs.category,
    author,
    async decrypt() {
      let decryptables = 0;
      if (Array.isArray(stanza.content)) {
        for (const { tag, attrs, content } of stanza.content) {
          if (tag === "verified_name" && content instanceof Uint8Array) {
            const cert = import_WAProto.proto.VerifiedNameCertificate.decode(content);
            const details = import_WAProto.proto.VerifiedNameCertificate.Details.decode(cert.details);
            fullMessage.verifiedBizName = details.verifiedName;
          }
          if (tag === "unavailable" && attrs.type === "view_once") {
            fullMessage.key.isViewOnce = true;
          }
          if (attrs.count && tag === "enc") {
            fullMessage.retryCount = Number(attrs.count);
          }
          if (tag !== "enc" && tag !== "plaintext") {
            continue;
          }
          if (!(content instanceof Uint8Array)) {
            continue;
          }
          decryptables += 1;
          let msgBuffer;
          const decryptionJid = await getDecryptionJid(author, repository);
          if (tag !== "plaintext") {
            await storeMappingFromEnvelope(stanza, author, repository, decryptionJid, logger);
          }
          try {
            const e2eType = tag === "plaintext" ? "plaintext" : attrs.type;
            switch (e2eType) {
              case "skmsg":
                msgBuffer = await repository.decryptGroupMessage({
                  group: sender,
                  authorJid: author,
                  msg: content
                });
                break;
              case "pkmsg":
              case "msg":
                msgBuffer = await repository.decryptMessage({
                  jid: decryptionJid,
                  type: e2eType,
                  ciphertext: content
                });
                break;
              case "plaintext":
                msgBuffer = content;
                break;
              default:
                throw new Error(`Unknown e2e type: ${e2eType}`);
            }
            let msg = import_WAProto.proto.Message.decode(e2eType !== "plaintext" ? (0, import_generics.unpadRandomMax16)(msgBuffer) : msgBuffer);
            msg = msg.deviceSentMessage?.message || msg;
            if (msg.senderKeyDistributionMessage) {
              try {
                await repository.processSenderKeyDistributionMessage({
                  authorJid: author,
                  item: msg.senderKeyDistributionMessage
                });
              } catch (err) {
                logger.error({ key: fullMessage.key, err }, "failed to process sender key distribution message");
              }
            }
            if (fullMessage.message) {
              Object.assign(fullMessage.message, msg);
            } else {
              fullMessage.message = msg;
            }
          } catch (err) {
            const errorContext = {
              key: fullMessage.key,
              err,
              messageType: tag === "plaintext" ? "plaintext" : attrs.type,
              sender,
              author,
              isSessionRecordError: isSessionRecordError(err)
            };
            logger.error(errorContext, "failed to decrypt message");
            fullMessage.messageStubType = import_WAProto.proto.WebMessageInfo.StubType.CIPHERTEXT;
            fullMessage.messageStubParameters = [err.message.toString()];
          }
        }
      }
      if (!decryptables && !fullMessage.key?.isViewOnce) {
        fullMessage.messageStubType = import_WAProto.proto.WebMessageInfo.StubType.CIPHERTEXT;
        fullMessage.messageStubParameters = [NO_MESSAGE_FOUND_ERROR_TEXT];
      }
    }
  };
};
function isSessionRecordError(error) {
  const errorMessage = error?.message || error?.toString() || "";
  return DECRYPTION_RETRY_CONFIG.sessionRecordErrors.some((errorPattern) => errorMessage.includes(errorPattern));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ACCOUNT_RESTRICTED_TEXT,
  DECRYPTION_RETRY_CONFIG,
  MISSING_KEYS_ERROR_TEXT,
  NACK_REASONS,
  NO_MESSAGE_FOUND_ERROR_TEXT,
  SERVER_ERROR_CODES,
  decodeMessageNode,
  decryptMessageNode,
  extractAddressingContext,
  getDecryptionJid
});
>>>>>>> origin/main
