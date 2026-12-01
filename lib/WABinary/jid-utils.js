<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transferDevice = exports.jidNormalizedUser = exports.isJidBot = exports.isHostedLidUser = exports.isHostedPnUser = exports.isJidNewsletter = exports.isJidLocationBroadcast = exports.isJidStatusBroadcast = exports.isJidGroup = exports.isJidBroadcast = exports.isLidUser = exports.isPnUser = exports.isJidMetaAI = exports.areJidsSameUser = exports.jidDecode = exports.jidEncode = exports.getServerFromDomainType = exports.WAJIDDomains = exports.META_AI_JID = exports.LOCATION_BROADCAST_JID = exports.STORIES_JID = exports.PSA_WID = exports.SERVER_JID = exports.OFFICIAL_BIZ_JID = exports.S_WHATSAPP_NET = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
exports.S_WHATSAPP_NET = '@s.whatsapp.net';
exports.OFFICIAL_BIZ_JID = '16505361212@c.us';
exports.SERVER_JID = 'server@c.us';
exports.PSA_WID = '0@c.us';
exports.STORIES_JID = 'status@broadcast';
exports.LOCATION_BROADCAST_JID = 'location@broadcast';
exports.META_AI_JID = '13135550002@c.us';
(function (WAJIDDomains) {
    WAJIDDomains[WAJIDDomains["WHATSAPP"] = 0] = "WHATSAPP";
    WAJIDDomains[WAJIDDomains["LID"] = 1] = "LID";
    WAJIDDomains[WAJIDDomains["HOSTED"] = 128] = "HOSTED";
    WAJIDDomains[WAJIDDomains["HOSTED_LID"] = 129] = "HOSTED_LID";
})(exports.WAJIDDomains || (exports.WAJIDDomains = {}));
const getServerFromDomainType = (initialServer, domainType) => {
    switch (domainType) {
        case exports.WAJIDDomains.LID:
            return 'lid';
        case exports.WAJIDDomains.HOSTED:
            return 'hosted';
        case exports.WAJIDDomains.HOSTED_LID:
            return 'hosted.lid';
        case exports.WAJIDDomains.WHATSAPP:
        default:
            return initialServer;
    }
};
exports.getServerFromDomainType = getServerFromDomainType;
const jidEncode = (user, server, device, agent) => {
    return `${user || ''}${!!agent ? `_${agent}` : ''}${!!device ? `:${device}` : ''}@${server || 'lid'}`;
};
exports.jidEncode = jidEncode;
const jidDecode = (jid) => {
    const sepIdx = typeof jid === 'string' ? jid.indexOf('@') : -1;
    if (sepIdx < 0) {
        return undefined;
    }
    const server = jid.slice(sepIdx + 1);
    const userCombined = jid.slice(0, sepIdx);
    const [userAgent, device] = userCombined.split(':');
    const [user, agent] = userAgent.split('_');
    let domainType = exports.WAJIDDomains.WHATSAPP;
    if (server === 'lid') {
        domainType = exports.WAJIDDomains.LID;
    }
    else if (server === 'hosted') {
        domainType = exports.WAJIDDomains.HOSTED;
    }
    else if (server === 'hosted.lid') {
        domainType = exports.WAJIDDomains.HOSTED_LID;
    }
    else if (agent) {
        domainType = parseInt(agent);
    }
    return {
        server: server,
        user: user,
        domainType,
        device: device ? +device : undefined
    };
};
exports.jidDecode = jidDecode;
const areJidsSameUser = (jid1, jid2) => (0, exports.jidDecode)(jid1)?.user === (0, exports.jidDecode)(jid2)?.user;
exports.areJidsSameUser = areJidsSameUser;
const isJidMetaAI = (jid) => jid?.endsWith('@bot');
exports.isJidMetaAI = isJidMetaAI;
const isPnUser = (jid) => jid?.endsWith('@s.whatsapp.net');
exports.isPnUser = isPnUser;
const isLidUser = (jid) => jid?.endsWith('@lid');
exports.isLidUser = isLidUser;
const isJidBroadcast = (jid) => jid?.endsWith('@broadcast');
exports.isJidBroadcast = isJidBroadcast;
const isJidGroup = (jid) => jid?.endsWith('@g.us');
exports.isJidGroup = isJidGroup;
const isJidStatusBroadcast = (jid) => jid === exports.STORIES_JID;
exports.isJidStatusBroadcast = isJidStatusBroadcast;
const isJidLocationBroadcast = (jid) => jid === exports.LOCATION_BROADCAST_JID;
exports.isJidLocationBroadcast = isJidLocationBroadcast;
const isJidNewsletter = (jid) => jid?.endsWith('@newsletter');
exports.isJidNewsletter = isJidNewsletter;
const isHostedPnUser = (jid) => jid?.endsWith('@hosted');
exports.isHostedPnUser = isHostedPnUser;
const isHostedLidUser = (jid) => jid?.endsWith('@hosted.lid');
exports.isHostedLidUser = isHostedLidUser;
const botRegexp = /^1313555\d{4}$|^131655500\d{2}$/;
const isJidBot = (jid) => jid && botRegexp.test(jid.split('@')[0]) && jid.endsWith('@c.us');
exports.isJidBot = isJidBot;
const jidNormalizedUser = (jid) => {
    const result = (0, exports.jidDecode)(jid);
    if (!result) {
        return '';
    }
    const { user, server } = result;
    return (0, exports.jidEncode)(user, server === 'c.us' ? 's.whatsapp.net' : server);
};
exports.jidNormalizedUser = jidNormalizedUser;
const transferDevice = (fromJid, toJid) => {
    const fromDecoded = (0, exports.jidDecode)(fromJid);
    const deviceId = fromDecoded?.device || 0;
    const { server, user } = (0, exports.jidDecode)(toJid);
    return (0, exports.jidEncode)(user, server, deviceId);
};
exports.transferDevice = transferDevice;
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
var jid_utils_exports = {};
__export(jid_utils_exports, {
  META_AI_JID: () => META_AI_JID,
  OFFICIAL_BIZ_JID: () => OFFICIAL_BIZ_JID,
  PSA_WID: () => PSA_WID,
  SERVER_JID: () => SERVER_JID,
  STORIES_JID: () => STORIES_JID,
  S_WHATSAPP_NET: () => S_WHATSAPP_NET,
  WAJIDDomains: () => WAJIDDomains,
  areJidsSameUser: () => areJidsSameUser,
  getServerFromDomainType: () => getServerFromDomainType,
  isHostedLidUser: () => isHostedLidUser,
  isHostedPnUser: () => isHostedPnUser,
  isJidBot: () => isJidBot,
  isJidBroadcast: () => isJidBroadcast,
  isJidGroup: () => isJidGroup,
  isJidMetaAI: () => isJidMetaAI,
  isJidNewsLetter: () => isJidNewsLetter,
  isJidNewsletter: () => isJidNewsletter,
  isJidStatusBroadcast: () => isJidStatusBroadcast,
  isJidUser: () => isJidUser,
  isLidUser: () => isLidUser,
  isPnUser: () => isPnUser,
  jidDecode: () => jidDecode,
  jidEncode: () => jidEncode,
  jidNormalizedUser: () => jidNormalizedUser,
  transferDevice: () => transferDevice
});
module.exports = __toCommonJS(jid_utils_exports);
const S_WHATSAPP_NET = "@s.whatsapp.net";
const OFFICIAL_BIZ_JID = "16505361212@c.us";
const SERVER_JID = "server@c.us";
const PSA_WID = "0@c.us";
const STORIES_JID = "status@broadcast";
const META_AI_JID = "13135550002@c.us";
var WAJIDDomains;
(function(WAJIDDomains2) {
  WAJIDDomains2[WAJIDDomains2["WHATSAPP"] = 0] = "WHATSAPP";
  WAJIDDomains2[WAJIDDomains2["LID"] = 1] = "LID";
  WAJIDDomains2[WAJIDDomains2["HOSTED"] = 128] = "HOSTED";
  WAJIDDomains2[WAJIDDomains2["HOSTED_LID"] = 129] = "HOSTED_LID";
})(WAJIDDomains || (WAJIDDomains = {}));
const getServerFromDomainType = (initialServer, domainType) => {
  switch (domainType) {
    case WAJIDDomains.LID:
      return "lid";
    case WAJIDDomains.HOSTED:
      return "hosted";
    case WAJIDDomains.HOSTED_LID:
      return "hosted.lid";
    case WAJIDDomains.WHATSAPP:
    default:
      return initialServer;
  }
};
const jidEncode = (user, server, device, agent) => {
  return `${user || ""}${!!agent ? `_${agent}` : ""}${!!device ? `:${device}` : ""}@${server}`;
};
const jidDecode = (jid) => {
  const sepIdx = typeof jid === "string" ? jid.indexOf("@") : -1;
  if (sepIdx < 0) {
    return void 0;
  }
  const server = jid.slice(sepIdx + 1);
  const userCombined = jid.slice(0, sepIdx);
  const [userAgent, device] = userCombined.split(":");
  const [user, agent] = userAgent.split("_");
  let domainType = WAJIDDomains.WHATSAPP;
  if (server === "lid") {
    domainType = WAJIDDomains.LID;
  } else if (server === "hosted") {
    domainType = WAJIDDomains.HOSTED;
  } else if (server === "hosted.lid") {
    domainType = WAJIDDomains.HOSTED_LID;
  } else if (agent) {
    domainType = parseInt(agent);
  }
  return {
    server,
    user,
    domainType,
    device: device ? +device : void 0
  };
};
const areJidsSameUser = (jid1, jid2) => jidDecode(jid1)?.user === jidDecode(jid2)?.user;
const isJidMetaAI = (jid) => jid?.endsWith("@bot");
const isPnUser = (jid) => jid?.endsWith("@s.whatsapp.net");
const isLidUser = (jid) => jid?.endsWith("@lid");
const isJidBroadcast = (jid) => jid?.endsWith("@broadcast");
const isJidGroup = (jid) => jid?.endsWith("@g.us");
const isJidStatusBroadcast = (jid) => jid === "status@broadcast";
const isJidNewsletter = (jid) => jid?.endsWith("@newsletter");
const isHostedPnUser = (jid) => jid?.endsWith("@hosted");
const isHostedLidUser = (jid) => jid?.endsWith("@hosted.lid");
const botRegexp = /^1313555\d{4}$|^131655500\d{2}$/;
const isJidBot = (jid) => jid && botRegexp.test(jid.split("@")[0]) && jid.endsWith("@c.us");
const jidNormalizedUser = (jid) => {
  const result = jidDecode(jid);
  if (!result) {
    return "";
  }
  const { user, server } = result;
  return jidEncode(user, server === "c.us" ? "s.whatsapp.net" : server);
};
const transferDevice = (fromJid, toJid) => {
  const fromDecoded = jidDecode(fromJid);
  const deviceId = fromDecoded?.device || 0;
  const { server, user } = jidDecode(toJid);
  return jidEncode(user, server, deviceId);
};
const isJidUser = (jid) => jid?.endsWith("@s.whatsapp.net");
const isJidNewsLetter = (jid) => jid?.endsWith("@newsletter");
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  META_AI_JID,
  OFFICIAL_BIZ_JID,
  PSA_WID,
  SERVER_JID,
  STORIES_JID,
  S_WHATSAPP_NET,
  WAJIDDomains,
  areJidsSameUser,
  getServerFromDomainType,
  isHostedLidUser,
  isHostedPnUser,
  isJidBot,
  isJidBroadcast,
  isJidGroup,
  isJidMetaAI,
  isJidNewsLetter,
  isJidNewsletter,
  isJidStatusBroadcast,
  isJidUser,
  isLidUser,
  isPnUser,
  jidDecode,
  jidEncode,
  jidNormalizedUser,
  transferDevice
});
>>>>>>> origin/main
