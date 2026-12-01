<<<<<<< HEAD
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimeMs = exports.UPLOAD_TIMEOUT = exports.INITIAL_PREKEY_COUNT = exports.MIN_PREKEY_COUNT = exports.HISTORY_SYNC_PAUSED_TIMEOUT_MS = exports.MEDIA_KEYS = exports.MEDIA_HKDF_KEY_MAPPING = exports.NEWSLETTER_MEDIA_PATH_MAP = exports.MEDIA_PATH_MAP = exports.DEFAULT_CONNECTION_CONFIG = exports.PAIRING_RESPONSE_GRACE_MS = exports.DEFAULT_CACHE_MAX_KEYS = exports.MEMBER_LABEL_MAX_LENGTH = exports.MAX_OUTBOUND_RESEND_ENTRIES = exports.DEFAULT_CACHE_TTLS = exports.PROCESSABLE_HISTORY_TYPES = exports.WA_CERT_DETAILS = exports.URL_REGEX = exports.NOISE_WA_HEADER = exports.KEY_BUNDLE_TYPE = exports.DICT_VERSION = exports.NOISE_MODE = exports.PLACEHOLDER_MAX_AGE_SECONDS = exports.STATUS_EXPIRY_SECONDS = exports.WA_DEFAULT_EPHEMERAL = exports.WA_ADV_HOSTED_DEVICE_SIG_PREFIX = exports.WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX = exports.WA_ADV_DEVICE_SIG_PREFIX = exports.WA_ADV_ACCOUNT_SIG_PREFIX = exports.PHONE_CONNECTION_CB = exports.DEF_TAG_PREFIX = exports.DEF_CALLBACK_PREFIX = exports.LIBRARY_NAME = exports.DONATE_URL = exports.CALL_AUDIO_PREFIX = exports.CALL_VIDEO_PREFIX = exports.DEFAULT_ORIGIN = exports.BIZ_BOT_SUPPORT_PAYLOAD = exports.UNAUTHORIZED_CODES = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const index_js_1 = require("../../WAProto/index.js");
const libsignal_js_1 = require("../Signal/libsignal.js");
const browser_utils_js_1 = require("../Utils/browser-utils.js");
const logger_js_1 = __importDefault(require("../Utils/logger.js"));
const version = [2, 3000, 1051456098];
exports.UNAUTHORIZED_CODES = [401, 403, 419];
exports.BIZ_BOT_SUPPORT_PAYLOAD = '{"version":1,"is_ai_message":true,"should_upload_client_logs":false,"should_show_system_message":false,"ticket_id":"7004947587700716","citation_items":[],"ticket_locale":"us"}';
exports.DEFAULT_ORIGIN = 'https://web.whatsapp.com';
exports.CALL_VIDEO_PREFIX = 'https://call.whatsapp.com/video/';
exports.CALL_AUDIO_PREFIX = 'https://call.whatsapp.com/voice/';
exports.DONATE_URL = 'https://github.com/nyzzpedia/baileys';
exports.LIBRARY_NAME = 'nyzzpedia/baileys';
exports.DEF_CALLBACK_PREFIX = 'CB:';
exports.DEF_TAG_PREFIX = 'TAG:';
exports.PHONE_CONNECTION_CB = 'CB:Pong';
exports.WA_ADV_ACCOUNT_SIG_PREFIX = Buffer.from([6, 0]);
exports.WA_ADV_DEVICE_SIG_PREFIX = Buffer.from([6, 1]);
exports.WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX = Buffer.from([6, 5]);
exports.WA_ADV_HOSTED_DEVICE_SIG_PREFIX = Buffer.from([6, 6]);
exports.WA_DEFAULT_EPHEMERAL = 7 * 24 * 60 * 60;
exports.STATUS_EXPIRY_SECONDS = 24 * 60 * 60;
exports.PLACEHOLDER_MAX_AGE_SECONDS = 14 * 24 * 60 * 60;
exports.NOISE_MODE = 'Noise_XX_25519_AESGCM_SHA256\0\0\0\0';
exports.DICT_VERSION = 3;
exports.KEY_BUNDLE_TYPE = Buffer.from([5]);
exports.NOISE_WA_HEADER = Buffer.from([87, 65, 6, exports.DICT_VERSION]);
exports.URL_REGEX = /https:\/\/(?![^:@\/\s]+:[^:@\/\s]+@)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?/g;
exports.WA_CERT_DETAILS = {
    SERIAL: 0,
    ISSUER: 'WhatsAppLongTerm1',
    PUBLIC_KEY: Buffer.from('142375574d0a587166aae71ebe516437c4a28b73e3695c6ce1f7f9545da8ee6b', 'hex')
};
exports.PROCESSABLE_HISTORY_TYPES = [
    index_js_1.proto.HistorySync.HistorySyncType.INITIAL_BOOTSTRAP,
    index_js_1.proto.HistorySync.HistorySyncType.PUSH_NAME,
    index_js_1.proto.HistorySync.HistorySyncType.RECENT,
    index_js_1.proto.HistorySync.HistorySyncType.FULL,
    index_js_1.proto.HistorySync.HistorySyncType.ON_DEMAND,
    index_js_1.proto.HistorySync.HistorySyncType.NON_BLOCKING_DATA,
    index_js_1.proto.HistorySync.HistorySyncType.INITIAL_STATUS_V3
];
exports.DEFAULT_CACHE_TTLS = {
    SIGNAL_STORE: 5 * 60,
    MSG_RETRY: 60 * 60,
    CALL_OFFER: 5 * 60,
    USER_DEVICES: 5 * 60,
    OUTBOUND_RESEND: 60
};
exports.MAX_OUTBOUND_RESEND_ENTRIES = 512;
exports.MEMBER_LABEL_MAX_LENGTH = 30;
exports.DEFAULT_CACHE_MAX_KEYS = 20000;
exports.PAIRING_RESPONSE_GRACE_MS = 30000;
exports.DEFAULT_CONNECTION_CONFIG = {
    version: version,
    browser: browser_utils_js_1.Browsers.macOS('Chrome'),
    waWebSocketUrl: 'wss://web.whatsapp.com/ws/chat',
    connectTimeoutMs: 20000,
    keepAliveIntervalMs: 15000,
    logger: logger_js_1.default.child({ class: 'elaina' }),
    emitOwnEvents: true,
    AnchorGuard: false,
    AnchorGuardConfig: {},
    defaultQueryTimeoutMs: 60000,
    customUploadHosts: [],
    retryRequestDelayMs: 250,
    maxMsgRetryCount: 3,
    maxEventListeners: 64,
    ackRetryDelayMs: 750,
    maxAckRetryCount: 3,
    maxRetryQueueSize: 64,
    pairingCodeTimeoutMs: 180000,
    fireInitQueries: true,
    auth: undefined,
    markOnlineOnConnect: true,
    syncFullHistory: true,
    patchMessageBeforeSending: msg => msg,
    shouldSyncHistoryMessage: ({ syncType }) => {
        return syncType !== index_js_1.proto.HistorySync.HistorySyncType.FULL;
    },
    shouldIgnoreJid: () => false,
    linkPreviewImageThumbnailWidth: 192,
    transactionOpts: { maxCommitRetries: 10, delayBetweenTriesMs: 3000 },
    generateHighQualityLinkPreview: true,
    enableAutoSessionRecreation: true,
    enableRecentMessageCache: true,
    options: {},
    appStateMacVerification: {
        patch: false,
        snapshot: false
    },
    countryCode: 'US',
    getMessage: async () => undefined,
    cachedGroupMetadata: async () => undefined,
    makeSignalRepository: libsignal_js_1.makeLibSignalRepository
};
exports.MEDIA_PATH_MAP = {
    image: '/mms/image',
    video: '/mms/video',
    document: '/mms/document',
    audio: '/mms/audio',
    sticker: '/mms/image',
    'sticker-pack': '/mms/sticker-pack',
    'thumbnail-sticker-pack': '/mms/thumbnail-sticker-pack',
    'thumbnail-link': '/mms/image',
    'thumbnail-image': '/mms/image',
    'thumbnail-video': '/mms/video',
    'thumbnail-document': '/mms/document',
    'product-catalog-image': '/product/image',
    'md-app-state': '',
    'md-msg-hist': '/mms/md-app-state',
    'biz-cover-photo': '/pps/biz-cover-photo'
};
exports.NEWSLETTER_MEDIA_PATH_MAP = {
    image: '/newsletter/newsletter-image',
    video: '/newsletter/newsletter-video',
    document: '/newsletter/newsletter-document',
    audio: '/newsletter/newsletter-audio',
    sticker: '/newsletter/newsletter-image',
    'thumbnail-link': '/newsletter/newsletter-thumbnail-link'
};
exports.MEDIA_HKDF_KEY_MAPPING = {
    audio: 'Audio',
    document: 'Document',
    gif: 'Video',
    image: 'Image',
    ppic: '',
    product: 'Image',
    ptt: 'Audio',
    'sticker-pack': 'Sticker Pack',
    'thumbnail-sticker-pack': 'Sticker Pack Thumbnail',
    sticker: 'Image',
    video: 'Video',
    'thumbnail-document': 'Document Thumbnail',
    'thumbnail-image': 'Image Thumbnail',
    'thumbnail-video': 'Video Thumbnail',
    'thumbnail-link': 'Link Thumbnail',
    'md-msg-hist': 'History',
    'md-app-state': 'App State',
    'product-catalog-image': 'Product Catalog Image',
    'payment-bg-image': 'Payment Background',
    ptv: 'Video',
    'biz-cover-photo': 'Image',
    location: 'Location',
    contact: 'Contact',
    'voip-token': 'Voip Token'
};
exports.MEDIA_KEYS = Object.keys(exports.MEDIA_PATH_MAP);
exports.HISTORY_SYNC_PAUSED_TIMEOUT_MS = 120000;
exports.MIN_PREKEY_COUNT = 5;
exports.INITIAL_PREKEY_COUNT = 812;
exports.UPLOAD_TIMEOUT = 30000;
exports.TimeMs = {
    Minute: 60 * 1000,
    Hour: 60 * 60 * 1000,
    Day: 24 * 60 * 60 * 1000,
    Week: 7 * 24 * 60 * 60 * 1000
};
=======
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var Defaults_exports = {};
__export(Defaults_exports, {
  CALL_AUDIO_PREFIX: () => CALL_AUDIO_PREFIX,
  CALL_VIDEO_PREFIX: () => CALL_VIDEO_PREFIX,
  DEFAULT_CACHE_TTLS: () => DEFAULT_CACHE_TTLS,
  DEFAULT_CONNECTION_CONFIG: () => DEFAULT_CONNECTION_CONFIG,
  DEFAULT_ORIGIN: () => DEFAULT_ORIGIN,
  DEF_CALLBACK_PREFIX: () => DEF_CALLBACK_PREFIX,
  DEF_TAG_PREFIX: () => DEF_TAG_PREFIX,
  DICT_VERSION: () => DICT_VERSION,
  HISTORY_SYNC_PAUSED_TIMEOUT_MS: () => HISTORY_SYNC_PAUSED_TIMEOUT_MS,
  INITIAL_PREKEY_COUNT: () => INITIAL_PREKEY_COUNT,
  KEY_BUNDLE_TYPE: () => KEY_BUNDLE_TYPE,
  MEDIA_HKDF_KEY_MAPPING: () => MEDIA_HKDF_KEY_MAPPING,
  MEDIA_KEYS: () => MEDIA_KEYS,
  MEDIA_PATH_MAP: () => MEDIA_PATH_MAP,
  MIN_PREKEY_COUNT: () => MIN_PREKEY_COUNT,
  NOISE_MODE: () => NOISE_MODE,
  NOISE_WA_HEADER: () => NOISE_WA_HEADER,
  PHONENUMBER_MCC: () => PHONENUMBER_MCC,
  PHONE_CONNECTION_CB: () => PHONE_CONNECTION_CB,
  PLACEHOLDER_MAX_AGE_SECONDS: () => PLACEHOLDER_MAX_AGE_SECONDS,
  PROCESSABLE_HISTORY_TYPES: () => PROCESSABLE_HISTORY_TYPES,
  STATUS_EXPIRY_SECONDS: () => STATUS_EXPIRY_SECONDS,
  TimeMs: () => TimeMs,
  UNAUTHORIZED_CODES: () => UNAUTHORIZED_CODES,
  UPLOAD_TIMEOUT: () => UPLOAD_TIMEOUT,
  URL_REGEX: () => URL_REGEX,
  WA_ADV_ACCOUNT_SIG_PREFIX: () => WA_ADV_ACCOUNT_SIG_PREFIX,
  WA_ADV_DEVICE_SIG_PREFIX: () => WA_ADV_DEVICE_SIG_PREFIX,
  WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX: () => WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX,
  WA_ADV_HOSTED_DEVICE_SIG_PREFIX: () => WA_ADV_HOSTED_DEVICE_SIG_PREFIX,
  WA_CERT_DETAILS: () => WA_CERT_DETAILS,
  WA_DEFAULT_EPHEMERAL: () => WA_DEFAULT_EPHEMERAL,
  version: () => version
});
module.exports = __toCommonJS(Defaults_exports);
var import_WAProto = require("../../WAProto/index.js");
var import_libsignal = require("../Signal/libsignal.js");
var import_browser_utils = require("../Utils/browser-utils.js");
var import_logger = __toESM(require("../Utils/logger.js"));
const version = [2, 3e3, 1043857760];
const PHONENUMBER_MCC = require("./phonenumber-mcc.json");
const UNAUTHORIZED_CODES = [401, 403, 419];
const DEFAULT_ORIGIN = "https://web.whatsapp.com";
const CALL_VIDEO_PREFIX = "https://call.whatsapp.com/video/";
const CALL_AUDIO_PREFIX = "https://call.whatsapp.com/voice/";
const DEF_CALLBACK_PREFIX = "CB:";
const DEF_TAG_PREFIX = "TAG:";
const PHONE_CONNECTION_CB = "CB:Pong";
const WA_ADV_ACCOUNT_SIG_PREFIX = Buffer.from([6, 0]);
const WA_ADV_DEVICE_SIG_PREFIX = Buffer.from([6, 1]);
const WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX = Buffer.from([6, 5]);
const WA_ADV_HOSTED_DEVICE_SIG_PREFIX = Buffer.from([6, 6]);
const WA_DEFAULT_EPHEMERAL = 7 * 24 * 60 * 60;
const STATUS_EXPIRY_SECONDS = 24 * 60 * 60;
const PLACEHOLDER_MAX_AGE_SECONDS = 14 * 24 * 60 * 60;
const NOISE_MODE = "Noise_XX_25519_AESGCM_SHA256\0\0\0\0";
const DICT_VERSION = 3;
const KEY_BUNDLE_TYPE = Buffer.from([5]);
const NOISE_WA_HEADER = Buffer.from([87, 65, 6, DICT_VERSION]);
const URL_REGEX = /https:\/\/(?![^:@\/\s]+:[^:@\/\s]+@)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?/g;
const WA_CERT_DETAILS = {
  SERIAL: 0,
  ISSUER: "WhatsAppLongTerm1",
  PUBLIC_KEY: Buffer.from("142375574d0a587166aae71ebe516437c4a28b73e3695c6ce1f7f9545da8ee6b", "hex")
};
const PROCESSABLE_HISTORY_TYPES = [
  import_WAProto.proto.HistorySync.HistorySyncType.INITIAL_BOOTSTRAP,
  import_WAProto.proto.HistorySync.HistorySyncType.PUSH_NAME,
  import_WAProto.proto.HistorySync.HistorySyncType.RECENT,
  import_WAProto.proto.HistorySync.HistorySyncType.FULL,
  import_WAProto.proto.HistorySync.HistorySyncType.ON_DEMAND,
  import_WAProto.proto.HistorySync.HistorySyncType.NON_BLOCKING_DATA,
  import_WAProto.proto.HistorySync.HistorySyncType.INITIAL_STATUS_V3
];
const DEFAULT_CACHE_TTLS = {
  SIGNAL_STORE: 5 * 60,
  // 5 minutes
  MSG_RETRY: 60 * 60,
  // 1 hour
  CALL_OFFER: 5 * 60,
  // 5 minutes
  USER_DEVICES: 5 * 60
  // 5 minutes
};
const DEFAULT_CONNECTION_CONFIG = {
  version,
  browser: import_browser_utils.Browsers.macOS("Chrome"),
  waWebSocketUrl: "wss://web.whatsapp.com/ws/chat",
  connectTimeoutMs: 2e4,
  keepAliveIntervalMs: 3e4,
  logger: import_logger.default.child({ class: "baileys" }),
  emitOwnEvents: true,
  defaultQueryTimeoutMs: 6e4,
  customUploadHosts: [],
  retryRequestDelayMs: 250,
  maxMsgRetryCount: 5,
  fireInitQueries: true,
  auth: void 0,
  markOnlineOnConnect: true,
  syncFullHistory: false,
  patchMessageBeforeSending: (msg) => msg,
  shouldSyncHistoryMessage: () => true,
  shouldIgnoreJid: () => false,
  linkPreviewImageThumbnailWidth: 192,
  transactionOpts: { maxCommitRetries: 10, delayBetweenTriesMs: 3e3 },
  generateHighQualityLinkPreview: false,
  enableAutoSessionRecreation: true,
  enableRecentMessageCache: true,
  options: {},
  appStateMacVerification: {
    patch: false,
    snapshot: false
  },
  countryCode: "US",
  getMessage: async () => void 0,
  cachedGroupMetadata: async () => void 0,
  makeSignalRepository: import_libsignal.makeLibSignalRepository
};
const MEDIA_PATH_MAP = {
  image: "/mms/image",
  video: "/mms/video",
  document: "/mms/document",
  audio: "/mms/audio",
  sticker: "/mms/image",
  "thumbnail-link": "/mms/image",
  "product-catalog-image": "/product/image",
  "md-app-state": "",
  "md-msg-hist": "/mms/md-app-state",
  "biz-cover-photo": "/pps/biz-cover-photo"
};
const MEDIA_HKDF_KEY_MAPPING = {
  audio: "Audio",
  document: "Document",
  gif: "Video",
  image: "Image",
  ppic: "",
  product: "Image",
  ptt: "Audio",
  sticker: "Image",
  video: "Video",
  "thumbnail-document": "Document Thumbnail",
  "thumbnail-image": "Image Thumbnail",
  "thumbnail-video": "Video Thumbnail",
  "thumbnail-link": "Link Thumbnail",
  "md-msg-hist": "History",
  "md-app-state": "App State",
  "product-catalog-image": "",
  "payment-bg-image": "Payment Background",
  ptv: "Video",
  "biz-cover-photo": "Image"
};
const MEDIA_KEYS = Object.keys(MEDIA_PATH_MAP);
const HISTORY_SYNC_PAUSED_TIMEOUT_MS = 12e4;
const MIN_PREKEY_COUNT = 5;
const INITIAL_PREKEY_COUNT = 812;
const UPLOAD_TIMEOUT = 3e4;
const TimeMs = {
  Minute: 60 * 1e3,
  Hour: 60 * 60 * 1e3,
  Day: 24 * 60 * 60 * 1e3,
  Week: 7 * 24 * 60 * 60 * 1e3
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CALL_AUDIO_PREFIX,
  CALL_VIDEO_PREFIX,
  DEFAULT_CACHE_TTLS,
  DEFAULT_CONNECTION_CONFIG,
  DEFAULT_ORIGIN,
  DEF_CALLBACK_PREFIX,
  DEF_TAG_PREFIX,
  DICT_VERSION,
  HISTORY_SYNC_PAUSED_TIMEOUT_MS,
  INITIAL_PREKEY_COUNT,
  KEY_BUNDLE_TYPE,
  MEDIA_HKDF_KEY_MAPPING,
  MEDIA_KEYS,
  MEDIA_PATH_MAP,
  MIN_PREKEY_COUNT,
  NOISE_MODE,
  NOISE_WA_HEADER,
  PHONENUMBER_MCC,
  PHONE_CONNECTION_CB,
  PLACEHOLDER_MAX_AGE_SECONDS,
  PROCESSABLE_HISTORY_TYPES,
  STATUS_EXPIRY_SECONDS,
  TimeMs,
  UNAUTHORIZED_CODES,
  UPLOAD_TIMEOUT,
  URL_REGEX,
  WA_ADV_ACCOUNT_SIG_PREFIX,
  WA_ADV_DEVICE_SIG_PREFIX,
  WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX,
  WA_ADV_HOSTED_DEVICE_SIG_PREFIX,
  WA_CERT_DETAILS,
  WA_DEFAULT_EPHEMERAL,
  version
});
>>>>>>> origin/main
