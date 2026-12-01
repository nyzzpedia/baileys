<<<<<<< HEAD
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeChatsSocket = exports.readSpamReportResult = exports.buildSpamListNode = exports.buildProfilePictureQueryContent = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const ttl_cache_js_1 = require("../Utils/ttl-cache.js");
const boom_1 = require("@hapi/boom");
const index_js_1 = require("../../WAProto/index.js");
const index_js_2 = require("../Defaults/index.js");
const index_js_3 = require("../Types/index.js");
const State_js_1 = require("../Types/State.js");
const index_js_4 = require("../Utils/index.js");
const make_mutex_js_1 = require("../Utils/make-mutex.js");
const process_message_js_1 = __importDefault(require("../Utils/process-message.js"));
const tc_token_utils_js_1 = require("../Utils/tc-token-utils.js");
const username_js_1 = require("../Utils/username.js");
const mex_js_1 = require("./mex.js");
const Mex_js_1 = require("../Types/Mex.js");
const index_js_5 = require("../WABinary/index.js");
const index_js_6 = require("../WAUSync/index.js");
const socket_js_1 = require("./socket.js");
const buildProfilePictureQueryContent = (type, tcTokenContent) => {
    const picture = { tag: 'picture', attrs: { type, query: 'url' } };
    if (tcTokenContent?.length) {
        picture.content = tcTokenContent;
    }
    return [picture];
};
exports.buildProfilePictureQueryContent = buildProfilePictureQueryContent;
const buildSpamListNode = (jid, options = {}) => {
    if (typeof jid !== 'string' || !jid.includes('@')) {
        throw new boom_1.Boom(`${JSON.stringify(jid)} is not a jid to report`, { statusCode: 400, data: { jid } });
    }
    const flow = options.flow ?? index_js_3.SPAM_FLOWS.OverflowMenuReport;
    if (typeof flow !== 'string' || !flow.length) {
        throw new boom_1.Boom('spam flow must be a non-empty string, see SPAM_FLOWS', { statusCode: 400, data: { flow } });
    }
    const attrs = {
        jid: (0, index_js_5.isJidGroup)(jid) ? jid : (0, index_js_5.jidNormalizedUser)(jid),
        spam_flow: flow
    };
    if (options.source) {
        attrs.source = (0, index_js_5.jidNormalizedUser)(options.source);
    }
    if (options.subject) {
        attrs.subject = options.subject;
    }
    if (typeof options.isKnownChat === 'boolean') {
        attrs.is_known_chat = options.isKnownChat ? 'true' : 'false';
    }
    return { tag: 'spam_list', attrs };
};
exports.buildSpamListNode = buildSpamListNode;
const readSpamReportResult = (sent, result) => {
    const error = (0, index_js_5.getBinaryNodeChild)(result, 'error');
    if (error) {
        throw new boom_1.Boom('reportSpam was rejected by the server', {
            statusCode: Number(error.attrs?.code) || 400,
            data: { jid: sent.attrs.jid, flow: sent.attrs.spam_flow, text: error.attrs?.text }
        });
    }
    return {
        jid: sent.attrs.jid,
        flow: sent.attrs.spam_flow,
        reported: true,
        node: result
    };
};
exports.readSpamReportResult = readSpamReportResult;
const makeChatsSocket = (config) => {
    const { logger, markOnlineOnConnect, fireInitQueries, appStateMacVerification, shouldIgnoreJid, shouldSyncHistoryMessage, getMessage } = config;
    const sock = (0, socket_js_1.makeSocket)(config);
    const { ev, ws, authState, generateMessageTag, sendNode, query, signalRepository, onUnexpectedError, sendUnifiedSession, registerSocketEndHandler } = sock;
    const getLIDForPN = signalRepository.lidMapping.getLIDForPN.bind(signalRepository.lidMapping);
    let privacySettings;
    const serverProps = {
        privacyTokenOn1to1: true,
        profilePicPrivacyToken: true,
        lidTrustedTokenIssueToLid: false
    };
    let lastServerProps = { ...(authState?.creds?.serverProps || {}) };
    let syncState = State_js_1.SyncState.Connecting;
    const messageMutex = (0, make_mutex_js_1.makeMutex)();
    const receiptMutex = (0, make_mutex_js_1.makeMutex)();
    const appStatePatchMutex = (0, make_mutex_js_1.makeMutex)();
    const notificationMutex = (0, make_mutex_js_1.makeMutex)();
    let awaitingSyncTimeout;
    const historySyncStatus = {
        initialBootstrapComplete: false,
        recentSyncComplete: false
    };
    let historySyncPausedTimeout;
    const blockedCollections = new Set();
    const placeholderResendCache = config.placeholderResendCache ||
        new ttl_cache_js_1.TTLCache({ stdTTL: index_js_2.DEFAULT_CACHE_TTLS.MSG_RETRY });
    const getAppStateSyncKey = async (keyId) => {
        const { [keyId]: key } = await authState.keys.get('app-state-sync-key', [keyId]);
        return key;
    };
    const fetchPrivacySettings = async (force = false) => {
        if (!privacySettings || force) {
            const { content } = await query({
                tag: 'iq',
                attrs: {
                    xmlns: 'privacy',
                    to: index_js_5.S_WHATSAPP_NET,
                    type: 'get'
                },
                content: [{ tag: 'privacy', attrs: {} }]
            });
            privacySettings = (0, index_js_5.reduceBinaryNodeToDictionary)(content?.[0], 'category');
        }
        return privacySettings;
    };
    const privacyQuery = async (name, value) => {
        await query({
            tag: 'iq',
            attrs: {
                xmlns: 'privacy',
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set'
            },
            content: [
                {
                    tag: 'privacy',
                    attrs: {},
                    content: [
                        {
                            tag: 'category',
                            attrs: { name, value }
                        }
                    ]
                }
            ]
        });
    };
    const updateMessagesPrivacy = async (value) => {
        await privacyQuery('messages', value);
    };
    const updateCallPrivacy = async (value) => {
        await privacyQuery('calladd', value);
    };
    const updateLastSeenPrivacy = async (value) => {
        await privacyQuery('last', value);
    };
    const updateOnlinePrivacy = async (value) => {
        await privacyQuery('online', value);
    };
    const updateProfilePicturePrivacy = async (value) => {
        await privacyQuery('profile', value);
    };
    const updateStatusPrivacy = async (value) => {
        await privacyQuery('status', value);
    };
    const updateReadReceiptsPrivacy = async (value) => {
        await privacyQuery('readreceipts', value);
    };
    const updateGroupsAddPrivacy = async (value) => {
        await privacyQuery('groupadd', value);
    };
    const updateDefaultDisappearingMode = async (duration) => {
        await query({
            tag: 'iq',
            attrs: {
                xmlns: 'disappearing_mode',
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set'
            },
            content: [
                {
                    tag: 'disappearing_mode',
                    attrs: {
                        duration: duration.toString()
                    }
                }
            ]
        });
    };
    const getBotListV2 = async () => {
        const resp = await query({
            tag: 'iq',
            attrs: {
                xmlns: 'bot',
                to: index_js_5.S_WHATSAPP_NET,
                type: 'get'
            },
            content: [
                {
                    tag: 'bot',
                    attrs: {
                        v: '2'
                    }
                }
            ]
        });
        const botNode = (0, index_js_5.getBinaryNodeChild)(resp, 'bot');
        const botList = [];
        for (const section of (0, index_js_5.getBinaryNodeChildren)(botNode, 'section')) {
            if (section.attrs.type === 'all') {
                for (const bot of (0, index_js_5.getBinaryNodeChildren)(section, 'bot')) {
                    botList.push({
                        jid: bot.attrs.jid,
                        personaId: bot.attrs['persona_id']
                    });
                }
            }
        }
        return botList;
    };
    const fetchStatus = async (...jids) => {
        const usyncQuery = new index_js_6.USyncQuery().withStatusProtocol();
        for (const jid of jids) {
            usyncQuery.withUser(new index_js_6.USyncUser().withId(jid));
        }
        const result = await sock.executeUSyncQuery(usyncQuery);
        if (result) {
            return result.list;
        }
    };
    const fetchDisappearingDuration = async (...jids) => {
        const usyncQuery = new index_js_6.USyncQuery().withDisappearingModeProtocol();
        for (const jid of jids) {
            usyncQuery.withUser(new index_js_6.USyncUser().withId(jid));
        }
        const result = await sock.executeUSyncQuery(usyncQuery);
        if (result) {
            return result.list;
        }
    };
    const findUserId = async (pnLid) => {
        const normalizedJid = (0, index_js_5.jidNormalizedUser)(pnLid);
        const userId = {
            lid: undefined,
            phoneNumber: undefined
        };
        if ((0, index_js_5.isPnUser)(normalizedJid) || (0, index_js_5.isHostedPnUser)(normalizedJid)) {
            userId.phoneNumber = normalizedJid;
            userId.lid = (0, index_js_5.jidNormalizedUser)((await signalRepository.lidMapping.getLIDsForPNs([normalizedJid]))?.[0]?.lid);
        }
        else if ((0, index_js_5.isLidUser)(normalizedJid) || (0, index_js_5.isHostedLidUser)(normalizedJid)) {
            userId.lid = normalizedJid;
            userId.phoneNumber = (0, index_js_5.jidNormalizedUser)((await signalRepository.lidMapping.getPNsForLIDs([normalizedJid]))?.[0]?.pn);
        }
        else {
            throw new boom_1.Boom('Invalid id input to find user ids', { statusCode: 400 });
        }
        return userId;
    };
    const updateProfilePicture = async (jid, content, dimensions) => {
        let targetJid;
        if (!jid) {
            throw new boom_1.Boom('Illegal no-jid profile update. Please specify either your ID or the ID of the chat you wish to update');
        }
        if ((0, index_js_5.jidNormalizedUser)(jid) !== (0, index_js_5.jidNormalizedUser)(authState.creds.me.id)) {
            targetJid = (0, index_js_5.jidNormalizedUser)(jid);
        }
        else {
            targetJid = undefined;
        }
        const { img } = await (0, index_js_4.generateProfilePicture)(content, dimensions);
        await query({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'w:profile:picture',
                ...(targetJid ? { target: targetJid } : {})
            },
            content: [
                {
                    tag: 'picture',
                    attrs: { type: 'image' },
                    content: img
                }
            ]
        });
    };
    const removeProfilePicture = async (jid) => {
        let targetJid;
        if (!jid) {
            throw new boom_1.Boom('Illegal no-jid profile update. Please specify either your ID or the ID of the chat you wish to update');
        }
        if ((0, index_js_5.jidNormalizedUser)(jid) !== (0, index_js_5.jidNormalizedUser)(authState.creds.me.id)) {
            targetJid = (0, index_js_5.jidNormalizedUser)(jid);
        }
        else {
            targetJid = undefined;
        }
        await query({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'w:profile:picture',
                ...(targetJid ? { target: targetJid } : {})
            }
        });
    };
    const updateProfileStatus = async (status) => {
        await query({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'status'
            },
            content: [
                {
                    tag: 'status',
                    attrs: {},
                    content: Buffer.from(status, 'utf-8')
                }
            ]
        });
    };
    const updateProfileName = async (name) => {
        await chatModify({ pushNameSetting: name }, '');
    };
    const executeWMexQuery = (variables, queryId, dataPath) => {
        return (0, mex_js_1.executeWMexQuery)(variables, queryId, dataPath, query, generateMessageTag);
    };
    const getUsername = async () => {
        const response = await executeWMexQuery({}, Mex_js_1.QueryIds.USERNAME_GET, Mex_js_1.XWAPaths.xwa2_username_get);
        const info = response?.username_info;
        return {
            username: info?.username ?? null,
            state: info?.state ?? null,
            pin: info?.pin ?? null
        };
    };
    const assertUsername = (username) => {
        const value = (0, username_js_1.stripUsernamePrefix)(username);
        const { isValid, errorType } = (0, username_js_1.validateUsername)(value);
        if (!isValid) {
            throw new boom_1.Boom(`username is not accepted by WhatsApp: ${errorType}`, { statusCode: 400, data: { username: value, errorType } });
        }
        return value;
    };
    const setUsername = async (username, options = {}) => {
        const variables = username
            ? {
                input: assertUsername(username),
                reserved: options.reserved ?? false,
                session_id: options.sessionId ?? generateMessageTag(),
                source: options.source ?? 'USER_INPUT'
            }
            : {};
        const response = await executeWMexQuery(variables, Mex_js_1.QueryIds.USERNAME_SET, Mex_js_1.XWAPaths.xwa2_username_set);
        return response?.result === 'SUCCESS';
    };
    const removeUsername = async () => {
        return setUsername(undefined);
    };
    const checkUsernameAvailability = async (username, options = {}) => {
        const response = await executeWMexQuery({
            input: assertUsername(username),
            session_id: options.sessionId ?? generateMessageTag(),
            source: options.source ?? 'USER_INPUT'
        }, Mex_js_1.QueryIds.USERNAME_CHECK, Mex_js_1.XWAPaths.xwa2_username_check);
        return {
            available: response?.result === 'SUCCESS',
            suggestions: response?.suggestions ?? [],
            response
        };
    };
    const setUsernamePin = async (pin) => {
        const value = String(pin ?? '');
        if (!(0, username_js_1.isUsernamePin)(value)) {
            throw new boom_1.Boom('username pin must be exactly 4 digits', { statusCode: 400, data: { pin: value } });
        }
        const response = await executeWMexQuery({ pin: value }, Mex_js_1.QueryIds.USERNAME_PIN_SET, Mex_js_1.XWAPaths.xwa2_username_pin_set);
        return response?.result === 'SUCCESS';
    };
    const removeUsernamePin = async () => {
        const response = await executeWMexQuery({ pin: null }, Mex_js_1.QueryIds.USERNAME_PIN_SET, Mex_js_1.XWAPaths.xwa2_username_pin_set);
        return response?.result === 'SUCCESS';
    };
    const updateTextStatus = async (text, options = {}) => {
        const input = {
            text: text === '' ? null : text ?? null,
            ephemeral_duration_sec: options.ephemeralDurationSec ?? 0
        };
        if (options.emoji) {
            input.emoji = { content: options.emoji };
        }
        return executeWMexQuery({ input }, Mex_js_1.QueryIds.UPDATE_TEXT_STATUS, Mex_js_1.XWAPaths.xwa2_update_text_status);
    };
    const fetchTextStatus = async (jids) => {
        const list = (Array.isArray(jids) ? jids : [jids]).map(jid => ({ jid: (0, index_js_5.jidNormalizedUser)(jid) }));
        return executeWMexQuery({ input: list }, Mex_js_1.QueryIds.TEXT_STATUS_LIST, Mex_js_1.XWAPaths.xwa2_text_status_list);
    };
    const fetchAbout = async (jid) => {
        const { user } = (0, index_js_5.jidDecode)((0, index_js_5.jidNormalizedUser)(jid)) || {};
        if (!user) {
            throw new boom_1.Boom('Invalid user jid', { statusCode: 400 });
        }
        const response = await executeWMexQuery({ user: { user_id: user } }, Mex_js_1.QueryIds.ABOUT_STATUS, Mex_js_1.XWAPaths.xwa2_users_updates_since);
        const updates = Array.isArray(response) ? response[0]?.updates : undefined;
        return {
            jid: (0, index_js_5.jidNormalizedUser)(jid),
            status: updates?.[0]?.text ?? null,
            response
        };
    };
    const fetchUserNotices = async (since = 0) => {
        const result = await query({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                type: 'get',
                xmlns: 'tos',
                id: generateMessageTag()
            },
            content: [{ tag: 'get_user_disclosures', attrs: { t: String(since) } }]
        });
        const notices = [];
        for (const node of (0, index_js_5.getBinaryNodeChildren)(result, 'notice')) {
            notices.push({
                id: node.attrs.id,
                stage: node.attrs.stage,
                t: node.attrs.t,
                version: node.attrs.version,
                type: node.attrs.type
            });
        }
        return notices;
    };
    const updateUserNoticeStage = async (noticeId, stage) => {
        await query({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'tos',
                id: generateMessageTag()
            },
            content: [{ tag: 'notice', attrs: { id: String(noticeId), stage: String(stage) } }]
        });
    };
    const fetchOptOutList = async (options = {}) => {
        const attrs = {
            to: index_js_5.S_WHATSAPP_NET,
            type: 'get',
            xmlns: 'optoutlist',
            id: generateMessageTag()
        };
        if (options.category) {
            attrs.category = options.category;
        }
        const content = options.dhash ? [{ tag: 'item', attrs: { dhash: options.dhash } }] : undefined;
        const result = await query({ tag: 'iq', attrs, content });
        return (0, index_js_5.getBinaryNodeChildren)(result, 'item').map(node => node.attrs);
    };
    const updateOptOut = async ({ jid, category, action, dhash, reason, entryPoint, signupId, duration }) => {
        const attrs = {
            jid: (0, index_js_5.jidNormalizedUser)(jid),
            category,
            action
        };
        if (dhash)
            attrs.dhash = dhash;
        if (reason)
            attrs.reason = reason;
        if (entryPoint)
            attrs.entry_point = entryPoint;
        if (signupId)
            attrs.signup_id = signupId;
        if (duration !== undefined && duration !== null)
            attrs.duration = String(duration);
        await query({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'optoutlist',
                id: generateMessageTag()
            },
            content: [{ tag: 'item', attrs }]
        });
    };
    const fetchPushSettings = async () => {
        const result = await query({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                type: 'get',
                xmlns: 'urn:xmpp:whatsapp:push',
                id: generateMessageTag()
            },
            content: [{ tag: 'settings', attrs: {} }]
        });
        return (0, index_js_5.getBinaryNodeChild)(result, 'settings')?.attrs ?? {};
    };
    const fetchServerLinkPreview = async (url) => {
        return executeWMexQuery({ input: { url } }, Mex_js_1.QueryIds.PLAINTEXT_LINK_PREVIEW, Mex_js_1.XWAPaths.xwa2_newsletter_link_preview);
    };
    const fetchBlocklist = async () => {
        const result = await query({
            tag: 'iq',
            attrs: {
                xmlns: 'blocklist',
                to: index_js_5.S_WHATSAPP_NET,
                type: 'get'
            }
        });
        const listNode = (0, index_js_5.getBinaryNodeChild)(result, 'list');
        return (0, index_js_5.getBinaryNodeChildren)(listNode, 'item').map(n => n.attrs.jid);
    };
    const updateBlockStatus = async (jid, action) => {
        const normalizedJid = (0, index_js_5.jidNormalizedUser)(jid);
        let lid;
        let pn_jid;
        if ((0, index_js_5.isLidUser)(normalizedJid) || (0, index_js_5.isHostedLidUser)(normalizedJid)) {
            lid = normalizedJid;
            if (action === 'block') {
                const pn = (await findUserId(normalizedJid)).phoneNumber;
                if (!pn) {
                    throw new boom_1.Boom(`Unable to resolve PN JID for LID: ${jid}`, { statusCode: 400 });
                }
                pn_jid = (0, index_js_5.jidNormalizedUser)(pn);
            }
        }
        else if ((0, index_js_5.isPnUser)(normalizedJid) || (0, index_js_5.isHostedPnUser)(normalizedJid)) {
            const mapped = (await findUserId(normalizedJid)).lid;
            if (!mapped) {
                throw new boom_1.Boom(`Unable to resolve LID for PN JID: ${jid}`, { statusCode: 400 });
            }
            lid = mapped;
            if (action === 'block') {
                pn_jid = (0, index_js_5.jidNormalizedUser)(normalizedJid);
            }
        }
        else {
            throw new boom_1.Boom(`Invalid jid: ${jid}`, { statusCode: 400 });
        }
        const itemAttrs = {
            action,
            jid: lid
        };
        if (action === 'block') {
            if (!pn_jid) {
                throw new boom_1.Boom(`pn_jid required for block: ${jid}`, { statusCode: 400 });
            }
            itemAttrs.pn_jid = pn_jid;
        }
        await query({
            tag: 'iq',
            attrs: {
                xmlns: 'blocklist',
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set'
            },
            content: [
                {
                    tag: 'item',
                    attrs: itemAttrs
                }
            ]
        });
    };
    const reportSpam = async (jid, options = {}) => {
        const node = (0, exports.buildSpamListNode)(jid, options);
        const result = await query({
            tag: 'iq',
            attrs: {
                xmlns: 'spam',
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set'
            },
            content: [node]
        });
        return (0, exports.readSpamReportResult)(node, result);
    };
    const getBusinessProfile = async (jid) => {
        const results = await query({
            tag: 'iq',
            attrs: {
                to: 's.whatsapp.net',
                xmlns: 'w:biz',
                type: 'get'
            },
            content: [
                {
                    tag: 'business_profile',
                    attrs: { v: '244' },
                    content: [
                        {
                            tag: 'profile',
                            attrs: { jid }
                        }
                    ]
                }
            ]
        });
        const profileNode = (0, index_js_5.getBinaryNodeChild)(results, 'business_profile');
        const profiles = (0, index_js_5.getBinaryNodeChild)(profileNode, 'profile');
        if (profiles) {
            const address = (0, index_js_5.getBinaryNodeChild)(profiles, 'address');
            const description = (0, index_js_5.getBinaryNodeChild)(profiles, 'description');
            const website = (0, index_js_5.getBinaryNodeChild)(profiles, 'website');
            const email = (0, index_js_5.getBinaryNodeChild)(profiles, 'email');
            const category = (0, index_js_5.getBinaryNodeChild)((0, index_js_5.getBinaryNodeChild)(profiles, 'categories'), 'category');
            const businessHours = (0, index_js_5.getBinaryNodeChild)(profiles, 'business_hours');
            const businessHoursConfig = businessHours
                ? (0, index_js_5.getBinaryNodeChildren)(businessHours, 'business_hours_config')
                : undefined;
            const websiteStr = website?.content?.toString();
            return {
                wid: profiles.attrs?.jid,
                address: address?.content?.toString(),
                description: description?.content?.toString() || '',
                website: websiteStr ? [websiteStr] : [],
                email: email?.content?.toString(),
                category: category?.content?.toString(),
                business_hours: {
                    timezone: businessHours?.attrs?.timezone,
                    business_config: businessHoursConfig?.map(({ attrs }) => attrs)
                }
            };
        }
    };
    const cleanDirtyBits = async (type, fromTimestamp) => {
        logger.info({ fromTimestamp }, 'clean dirty bits ' + type);
        await sendNode({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'urn:xmpp:whatsapp:dirty',
                id: generateMessageTag()
            },
            content: [
                {
                    tag: 'clean',
                    attrs: {
                        type,
                        ...(fromTimestamp ? { timestamp: fromTimestamp.toString() } : null)
                    }
                }
            ]
        });
    };
    const newAppStateChunkHandler = (isInitialSync) => {
        return {
            onMutation(mutation) {
                (0, index_js_4.processSyncAction)(mutation, ev, authState.creds.me, isInitialSync ? { accountSettings: authState.creds.accountSettings } : undefined, logger);
            }
        };
    };
    const resyncAppState = ev.createBufferedFunction(async (collections, isInitialSync) => {
        const appStateSyncKeyCache = new Map();
        const getCachedAppStateSyncKey = async (keyId) => {
            if (appStateSyncKeyCache.has(keyId)) {
                return appStateSyncKeyCache.get(keyId) ?? undefined;
            }
            const key = await getAppStateSyncKey(keyId);
            appStateSyncKeyCache.set(keyId, key ?? null);
            return key;
        };
        const initialVersionMap = {};
        const globalMutationMap = {};
        await authState.keys.transaction(async () => {
            const collectionsToHandle = new Set(collections);
            const attemptsMap = {};
            const forceSnapshotCollections = new Set();
            while (collectionsToHandle.size) {
                const states = {};
                const nodes = [];
                for (const name of collectionsToHandle) {
                    const result = await authState.keys.get('app-state-sync-version', [name]);
                    let state = result[name];
                    if (state) {
                        state = (0, index_js_4.ensureLTHashStateVersion)(state);
                        if (typeof initialVersionMap[name] === 'undefined') {
                            initialVersionMap[name] = state.version;
                        }
                    }
                    else {
                        state = (0, index_js_4.newLTHashState)();
                    }
                    states[name] = state;
                    const shouldForceSnapshot = forceSnapshotCollections.has(name);
                    if (shouldForceSnapshot) {
                        forceSnapshotCollections.delete(name);
                    }
                    logger.info(`resyncing ${name} from v${state.version}${shouldForceSnapshot ? ' (forcing snapshot)' : ''}`);
                    nodes.push({
                        tag: 'collection',
                        attrs: {
                            name,
                            version: state.version.toString(),
                            return_snapshot: (shouldForceSnapshot || !state.version).toString()
                        }
                    });
                }
                const result = await query({
                    tag: 'iq',
                    attrs: {
                        to: index_js_5.S_WHATSAPP_NET,
                        xmlns: 'w:sync:app:state',
                        type: 'set'
                    },
                    content: [
                        {
                            tag: 'sync',
                            attrs: {},
                            content: nodes
                        }
                    ]
                });
                const decoded = await (0, index_js_4.extractSyncdPatches)(result, config?.options);
                for (const key in decoded) {
                    const name = key;
                    const { patches, hasMorePatches, snapshot } = decoded[name];
                    try {
                        if (snapshot) {
                            const { state: newState, mutationMap } = await (0, index_js_4.decodeSyncdSnapshot)(name, snapshot, getCachedAppStateSyncKey, initialVersionMap[name], appStateMacVerification.snapshot, logger);
                            states[name] = newState;
                            Object.assign(globalMutationMap, mutationMap);
                            logger.info(`restored state of ${name} from snapshot to v${newState.version} with mutations`);
                            await authState.keys.set({ 'app-state-sync-version': { [name]: newState } });
                        }
                        if (patches.length) {
                            const { state: newState, mutationMap } = await (0, index_js_4.decodePatches)(name, patches, states[name], getCachedAppStateSyncKey, config.options, initialVersionMap[name], logger, appStateMacVerification.patch);
                            await authState.keys.set({ 'app-state-sync-version': { [name]: newState } });
                            logger.info(`synced ${name} to v${newState.version}`);
                            initialVersionMap[name] = newState.version;
                            Object.assign(globalMutationMap, mutationMap);
                        }
                        if (hasMorePatches) {
                            logger.info(`${name} has more patches...`);
                        }
                        else {
                            collectionsToHandle.delete(name);
                        }
                    }
                    catch (error) {
                        attemptsMap[name] = (attemptsMap[name] || 0) + 1;
                        const logData = {
                            name,
                            attempt: attemptsMap[name],
                            version: states[name].version,
                            statusCode: error.output?.statusCode,
                            errorType: error.name,
                            error: error.stack
                        };
                        if ((0, index_js_4.isMissingKeyError)(error) && attemptsMap[name] >= index_js_4.MAX_SYNC_ATTEMPTS) {
                            logger.warn(logData, `${name} blocked on missing key from v${states[name].version}, parking after ${attemptsMap[name]} attempts`);
                            blockedCollections.add(name);
                            collectionsToHandle.delete(name);
                        }
                        else if ((0, index_js_4.isMissingKeyError)(error)) {
                            logger.info(logData, `${name} blocked on missing key from v${states[name].version}, retrying with snapshot`);
                            forceSnapshotCollections.add(name);
                        }
                        else if ((0, index_js_4.isAppStateSyncIrrecoverable)(error, attemptsMap[name])) {
                            logger.warn(logData, `failed to sync ${name} from v${states[name].version}, giving up`);
                            collectionsToHandle.delete(name);
                        }
                        else {
                            logger.info(logData, `failed to sync ${name} from v${states[name].version}, forcing snapshot retry`);
                            forceSnapshotCollections.add(name);
                        }
                    }
                }
            }
        }, authState?.creds?.me?.id || 'resync-app-state');
        const { onMutation } = newAppStateChunkHandler(isInitialSync);
        for (const key in globalMutationMap) {
            onMutation(globalMutationMap[key]);
        }
    });
    const profilePictureUrl = async (jid, type = 'image', timeoutMs = 5000, shouldIncludeTcToken = true) => {
        const normalizedJid = (0, index_js_5.jidNormalizedUser)(jid);
        const isUserJid = (0, index_js_5.isPnUser)(normalizedJid) || (0, index_js_5.isLidUser)(normalizedJid);
        const me = authState.creds.me;
        const isSelf = me && (normalizedJid === (0, index_js_5.jidNormalizedUser)(me.id) || (me.lid && normalizedJid === (0, index_js_5.jidNormalizedUser)(me.lid)));
        let tcTokenContent;
        if (shouldIncludeTcToken && serverProps.profilePicPrivacyToken && isUserJid && !isSelf) {
            tcTokenContent = await (0, tc_token_utils_js_1.buildTcTokenFromJid)({
                authState,
                jid: normalizedJid,
                getLIDForPN
            });
        }
        jid = (0, index_js_5.jidNormalizedUser)(jid);
        const result = await query({
            tag: 'iq',
            attrs: {
                target: jid,
                to: index_js_5.S_WHATSAPP_NET,
                type: 'get',
                xmlns: 'w:profile:picture'
            },
            content: (0, exports.buildProfilePictureQueryContent)(type, tcTokenContent)
        }, timeoutMs);
        const child = (0, index_js_5.getBinaryNodeChild)(result, 'picture');
        return child?.attrs?.url;
    };
    const createCallLink = async (type, event, timeoutMs) => {
        const result = await query({
            tag: 'call',
            attrs: {
                id: generateMessageTag(),
                to: '@call'
            },
            content: [
                {
                    tag: 'link_create',
                    attrs: { media: type },
                    content: event ? [{ tag: 'event', attrs: { start_time: String(event.startTime) } }] : undefined
                }
            ]
        }, timeoutMs);
        const child = (0, index_js_5.getBinaryNodeChild)(result, 'link_create');
        return child?.attrs?.token;
    };
    const sendPresenceUpdate = async (type, toJid) => {
        const me = authState.creds.me;
        const isAvailableType = type === 'available';
        if (isAvailableType || type === 'unavailable') {
            if (!me.name) {
                logger.warn('no name present, ignoring presence update request...');
                return;
            }
            ev.emit('connection.update', { isOnline: isAvailableType });
            if (isAvailableType) {
                void sendUnifiedSession();
            }
            await sendNode({
                tag: 'presence',
                attrs: {
                    name: me.name.replace(/@/g, ''),
                    type
                }
            });
        }
        else {
            const { server } = (0, index_js_5.jidDecode)(toJid);
            const isLid = server === 'lid';
            await sendNode({
                tag: 'chatstate',
                attrs: {
                    from: isLid ? me.lid : me.id,
                    to: toJid
                },
                content: [
                    {
                        tag: type === 'recording' ? 'composing' : type,
                        attrs: type === 'recording' ? { media: 'audio' } : {}
                    }
                ]
            });
        }
    };
    const presenceSubscribe = async (toJid) => {
        const normalizedToJid = (0, index_js_5.jidNormalizedUser)(toJid);
        const isUserJid = (0, index_js_5.isPnUser)(normalizedToJid) || (0, index_js_5.isLidUser)(normalizedToJid);
        const tcTokenContent = isUserJid
            ? await (0, tc_token_utils_js_1.buildTcTokenFromJid)({ authState, jid: normalizedToJid, getLIDForPN })
            : undefined;
        return sendNode({
            tag: 'presence',
            attrs: {
                to: toJid,
                id: generateMessageTag(),
                type: 'subscribe'
            },
            content: tcTokenContent
        });
    };
    const handlePresenceUpdate = ({ tag, attrs, content }) => {
        let presence;
        const jid = attrs.from;
        const participant = attrs.participant || attrs.from;
        if (shouldIgnoreJid(jid) && jid !== index_js_5.S_WHATSAPP_NET) {
            return;
        }
        if (tag === 'presence') {
            presence = {
                lastKnownPresence: attrs.type === 'unavailable' ? 'unavailable' : 'available',
                lastSeen: attrs.last && attrs.last !== 'deny' ? +attrs.last : undefined,
                groupOnlineCount: attrs.count ? +attrs.count : undefined
            };
        }
        else if (Array.isArray(content)) {
            const [firstChild] = content;
            let type = firstChild.tag;
            if (type === 'paused') {
                type = 'available';
            }
            if (firstChild.attrs?.media === 'audio') {
                type = 'recording';
            }
            presence = { lastKnownPresence: type };
        }
        else {
            logger.error({ tag, attrs, content }, 'recv invalid presence node');
        }
        if (presence) {
            ev.emit('presence.update', { id: jid, presences: { [participant]: presence } });
        }
    };
    const appPatch = async (patchCreate) => {
        const name = patchCreate.type;
        const myAppStateKeyId = authState.creds.myAppStateKeyId;
        if (!myAppStateKeyId) {
            throw new boom_1.Boom('App state key not present!', { statusCode: 400 });
        }
        let initial;
        let encodeResult;
        await appStatePatchMutex.mutex(async () => {
            await authState.keys.transaction(async () => {
                logger.debug({ patch: patchCreate }, 'applying app patch');
                await resyncAppState([name], false);
                const { [name]: currentSyncVersion } = await authState.keys.get('app-state-sync-version', [name]);
                initial = currentSyncVersion ? (0, index_js_4.ensureLTHashStateVersion)(currentSyncVersion) : (0, index_js_4.newLTHashState)();
                encodeResult = await (0, index_js_4.encodeSyncdPatch)(patchCreate, myAppStateKeyId, initial, getAppStateSyncKey);
                const { patch, state } = encodeResult;
                const node = {
                    tag: 'iq',
                    attrs: {
                        to: index_js_5.S_WHATSAPP_NET,
                        type: 'set',
                        xmlns: 'w:sync:app:state'
                    },
                    content: [
                        {
                            tag: 'sync',
                            attrs: {},
                            content: [
                                {
                                    tag: 'collection',
                                    attrs: {
                                        name,
                                        version: (state.version - 1).toString(),
                                        return_snapshot: 'false'
                                    },
                                    content: [
                                        {
                                            tag: 'patch',
                                            attrs: {},
                                            content: index_js_1.proto.SyncdPatch.encode(patch).finish()
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                };
                await query(node);
                await authState.keys.set({ 'app-state-sync-version': { [name]: state } });
            }, authState?.creds?.me?.id || 'app-patch');
        });
        if (config.emitOwnEvents) {
            const { onMutation } = newAppStateChunkHandler(false);
            const { mutationMap } = await (0, index_js_4.decodePatches)(name, [{ ...encodeResult.patch, version: { version: encodeResult.state.version } }], initial, getAppStateSyncKey, config.options, undefined, logger);
            for (const key in mutationMap) {
                onMutation(mutationMap[key]);
            }
        }
    };
    const fetchProps = async ({ full = false } = {}) => {
        const hash = full ? undefined : authState?.creds?.lastPropHash;
        const resultNode = await query({
            tag: 'iq',
            attrs: {
                to: index_js_5.S_WHATSAPP_NET,
                xmlns: 'abt',
                type: 'get'
            },
            content: [
                {
                    tag: 'props',
                    attrs: {
                        protocol: '1',
                        ...(hash ? { hash } : {})
                    }
                }
            ]
        });
        const propsNode = (0, index_js_5.getBinaryNodeChild)(resultNode, 'props');
        if (propsNode) {
            const delta = (0, index_js_5.reduceBinaryNodeToDictionary)(propsNode, 'prop');
            const update = {};
            if (full) {
                lastServerProps = delta;
                update.serverProps = delta;
            }
            else if (Object.keys(delta).length) {
                lastServerProps = { ...lastServerProps, ...delta };
                update.serverProps = lastServerProps;
            }
            if (propsNode.attrs?.hash && propsNode.attrs.hash !== authState.creds.lastPropHash) {
                update.lastPropHash = propsNode.attrs.hash;
            }
            if (Object.keys(update).length) {
                Object.assign(authState.creds, update);
                ev.emit('creds.update', update);
            }
        }
        const props = lastServerProps;
        const privacyTokenProp = props['10518'] ?? props['privacy_token_sending_on_all_1_on_1_messages'];
        if (privacyTokenProp !== undefined) {
            serverProps.privacyTokenOn1to1 = privacyTokenProp === 'true' || privacyTokenProp === '1';
        }
        const profilePicProp = props['9666'] ?? props['profile_scraping_privacy_token_in_photo_iq'];
        if (profilePicProp !== undefined) {
            serverProps.profilePicPrivacyToken = profilePicProp === 'true' || profilePicProp === '1';
        }
        const lidIssueProp = props['14303'] ?? props['lid_trusted_token_issue_to_lid'];
        if (lidIssueProp !== undefined) {
            serverProps.lidTrustedTokenIssueToLid = lidIssueProp === 'true' || lidIssueProp === '1';
        }
        logger.debug({ serverProps, count: Object.keys(props).length }, 'fetched props');
        return props;
    };
    const getServerProps = async ({ refresh = false } = {}) => {
        if (refresh) {
            return fetchProps({ full: true });
        }
        if (!Object.keys(lastServerProps).length) {
            await fetchProps({ full: true });
        }
        return lastServerProps;
    };
    const chatModify = (mod, jid) => {
        const patch = (0, index_js_4.chatModificationToAppPatch)(mod, jid);
        return appPatch(patch);
    };
    const updateDisableLinkPreviewsPrivacy = (isPreviewsDisabled) => {
        return chatModify({
            disableLinkPreviews: { isPreviewsDisabled }
        }, '');
    };
    const star = (jid, messages, star) => {
        return chatModify({
            star: {
                messages,
                star
            }
        }, jid);
    };
    const addOrEditContact = (jid, contact) => {
        return chatModify({
            contact
        }, jid);
    };
    const removeContact = (jid) => {
        return chatModify({
            contact: null
        }, jid);
    };
    const addLabel = (jid, labels) => {
        return chatModify({
            addLabel: {
                ...labels
            }
        }, jid);
    };
    const addChatLabel = (jid, labelId) => {
        return chatModify({
            addChatLabel: {
                labelId
            }
        }, jid);
    };
    const removeChatLabel = (jid, labelId) => {
        return chatModify({
            removeChatLabel: {
                labelId
            }
        }, jid);
    };
    const addMessageLabel = (jid, messageId, labelId) => {
        return chatModify({
            addMessageLabel: {
                messageId,
                labelId
            }
        }, jid);
    };
    const removeMessageLabel = (jid, messageId, labelId) => {
        return chatModify({
            removeMessageLabel: {
                messageId,
                labelId
            }
        }, jid);
    };
    const addOrEditQuickReply = (quickReply) => {
        return chatModify({
            quickReply
        }, '');
    };
    const removeQuickReply = (timestamp) => {
        return chatModify({
            quickReply: { timestamp, deleted: true }
        }, '');
    };
    const executeInitQueries = async () => {
        await Promise.all([fetchProps(), fetchBlocklist(), fetchPrivacySettings()]);
    };
    const upsertMessage = ev.createBufferedFunction(async (msg, type) => {
        ev.emit('messages.upsert', { messages: [msg], type });
        if (!!msg.pushName) {
            let jid = msg.key.fromMe ? authState.creds.me.id : msg.key.participant || msg.key.remoteJid;
            jid = (0, index_js_5.jidNormalizedUser)(jid);
            if (!msg.key.fromMe) {
                ev.emit('contacts.update', [{ id: jid, notify: msg.pushName, verifiedName: msg.verifiedBizName }]);
            }
            if (msg.key.fromMe && msg.pushName && authState.creds.me?.name !== msg.pushName) {
                ev.emit('creds.update', { me: { ...authState.creds.me, name: msg.pushName } });
            }
        }
        const historyMsg = (0, index_js_4.getHistoryMsg)(msg.message);
        const shouldProcessHistoryMsg = historyMsg
            ? shouldSyncHistoryMessage(historyMsg) &&
                index_js_2.PROCESSABLE_HISTORY_TYPES.includes(historyMsg.syncType)
            : false;
        if (historyMsg && shouldProcessHistoryMsg) {
            const syncType = historyMsg.syncType;
            if (syncType === index_js_1.proto.HistorySync.HistorySyncType.INITIAL_BOOTSTRAP &&
                !historySyncStatus.initialBootstrapComplete) {
                historySyncStatus.initialBootstrapComplete = true;
                ev.emit('messaging-history.status', {
                    syncType,
                    status: 'complete',
                    explicit: true
                });
            }
            if (syncType === index_js_1.proto.HistorySync.HistorySyncType.RECENT &&
                historyMsg.progress === 100 &&
                !historySyncStatus.recentSyncComplete) {
                historySyncStatus.recentSyncComplete = true;
                clearTimeout(historySyncPausedTimeout);
                historySyncPausedTimeout = undefined;
                ev.emit('messaging-history.status', {
                    syncType,
                    status: 'complete',
                    explicit: true
                });
            }
            if (syncType === index_js_1.proto.HistorySync.HistorySyncType.RECENT && !historySyncStatus.recentSyncComplete) {
                clearTimeout(historySyncPausedTimeout);
                historySyncPausedTimeout = setTimeout(() => {
                    if (!historySyncStatus.recentSyncComplete) {
                        historySyncStatus.recentSyncComplete = true;
                        ev.emit('messaging-history.status', {
                            syncType: index_js_1.proto.HistorySync.HistorySyncType.RECENT,
                            status: 'paused',
                            explicit: false
                        });
                    }
                    historySyncPausedTimeout = undefined;
                }, index_js_2.HISTORY_SYNC_PAUSED_TIMEOUT_MS);
            }
        }
        if (historyMsg && syncState === State_js_1.SyncState.AwaitingInitialSync) {
            if (awaitingSyncTimeout) {
                clearTimeout(awaitingSyncTimeout);
                awaitingSyncTimeout = undefined;
            }
            if (shouldProcessHistoryMsg) {
                syncState = State_js_1.SyncState.Syncing;
                logger.info('Transitioned to Syncing state');
            }
            else {
                syncState = State_js_1.SyncState.Online;
                logger.info('History sync skipped, transitioning to Online state and flushing buffer');
                ev.flush();
            }
        }
        const doAppStateSync = async () => {
            if (syncState === State_js_1.SyncState.Syncing) {
                blockedCollections.clear();
                logger.info('Doing app state sync');
                await resyncAppState(index_js_3.ALL_WA_PATCH_NAMES, true);
                syncState = State_js_1.SyncState.Online;
                logger.info('App state sync complete, transitioning to Online state and flushing buffer');
                ev.flush();
                const accountSyncCounter = (authState.creds.accountSyncCounter || 0) + 1;
                ev.emit('creds.update', { accountSyncCounter });
            }
        };
        await Promise.all([
            (async () => {
                if (shouldProcessHistoryMsg) {
                    await doAppStateSync();
                }
            })(),
            (0, process_message_js_1.default)(msg, {
                signalRepository,
                shouldProcessHistoryMsg,
                placeholderResendCache,
                ev,
                creds: authState.creds,
                keyStore: authState.keys,
                logger,
                options: config.options,
                getMessage
            })
        ]);
        if (msg.message?.protocolMessage?.appStateSyncKeyShare && syncState === State_js_1.SyncState.Syncing) {
            logger.info('App state sync key arrived, triggering app state sync');
            await doAppStateSync();
        }
    });
    ws.on('CB:presence', handlePresenceUpdate);
    ws.on('CB:chatstate', handlePresenceUpdate);
    ws.on('CB:ib,,dirty', async (node) => {
        const { attrs } = (0, index_js_5.getBinaryNodeChild)(node, 'dirty');
        const type = attrs.type;
        switch (type) {
            case 'account_sync':
                if (attrs.timestamp) {
                    let { lastAccountSyncTimestamp } = authState.creds;
                    if (lastAccountSyncTimestamp) {
                        await cleanDirtyBits('account_sync', lastAccountSyncTimestamp);
                    }
                    lastAccountSyncTimestamp = +attrs.timestamp;
                    ev.emit('creds.update', { lastAccountSyncTimestamp });
                }
                break;
            case 'groups':
                break;
            default:
                logger.info({ node }, 'received unknown sync');
                break;
        }
    });
    ev.on('connection.update', ({ connection, receivedPendingNotifications }) => {
        if (connection === 'close') {
            blockedCollections.clear();
            clearTimeout(historySyncPausedTimeout);
            historySyncPausedTimeout = undefined;
        }
        if (connection === 'open') {
            if (fireInitQueries) {
                executeInitQueries().catch(error => onUnexpectedError(error, 'init queries'));
            }
            sendPresenceUpdate(markOnlineOnConnect ? 'available' : 'unavailable').catch(error => onUnexpectedError(error, 'presence update requests'));
        }
        if (!receivedPendingNotifications || syncState !== State_js_1.SyncState.Connecting) {
            return;
        }
        historySyncStatus.initialBootstrapComplete = false;
        historySyncStatus.recentSyncComplete = false;
        clearTimeout(historySyncPausedTimeout);
        historySyncPausedTimeout = undefined;
        syncState = State_js_1.SyncState.AwaitingInitialSync;
        logger.info('Connection is now AwaitingInitialSync, buffering events');
        ev.buffer();
        const willSyncHistory = shouldSyncHistoryMessage(index_js_1.proto.Message.HistorySyncNotification.create({
            syncType: index_js_1.proto.HistorySync.HistorySyncType.RECENT
        }));
        if (!willSyncHistory) {
            logger.info('History sync is disabled by config, not waiting for notification. Transitioning to Online.');
            syncState = State_js_1.SyncState.Online;
            setTimeout(() => ev.flush(), 0);
            return;
        }
        if (authState.creds.accountSyncCounter > 0) {
            logger.info('Reconnection with existing sync data, skipping history sync wait. Transitioning to Online.');
            syncState = State_js_1.SyncState.Online;
            setTimeout(() => ev.flush(), 0);
            return;
        }
        logger.info('First connection, awaiting history sync notification with a 20s timeout.');
        if (awaitingSyncTimeout) {
            clearTimeout(awaitingSyncTimeout);
        }
        awaitingSyncTimeout = setTimeout(() => {
            if (syncState === State_js_1.SyncState.AwaitingInitialSync) {
                logger.warn('Timeout in AwaitingInitialSync, forcing state to Online and flushing buffer');
                syncState = State_js_1.SyncState.Online;
                ev.flush();
                const accountSyncCounter = (authState.creds.accountSyncCounter || 0) + 1;
                ev.emit('creds.update', { accountSyncCounter });
            }
        }, 20000);
    });
    ev.on('creds.update', ({ myAppStateKeyId }) => {
        if (!myAppStateKeyId || blockedCollections.size === 0) {
            return;
        }
        if (syncState === State_js_1.SyncState.Syncing) {
            blockedCollections.clear();
            return;
        }
        const collections = [...blockedCollections];
        blockedCollections.clear();
        logger.info({ collections }, 'app state sync key arrived, re-syncing blocked collections');
        resyncAppState(collections, false).catch(error => onUnexpectedError(error, 'blocked collections resync'));
    });
    ev.on('lid-mapping.update', async ({ lid, pn }) => {
        try {
            await signalRepository.lidMapping.storeLIDPNMappings([{ lid, pn }]);
        }
        catch (error) {
            logger.warn({ lid, pn, error }, 'Failed to store LID-PN mapping');
        }
    });
    registerSocketEndHandler(() => {
        if (awaitingSyncTimeout) {
            clearTimeout(awaitingSyncTimeout);
            awaitingSyncTimeout = undefined;
        }
        if (!config.placeholderResendCache && placeholderResendCache.close) {
            placeholderResendCache.close();
        }
        syncState = State_js_1.SyncState.Connecting;
        privacySettings = undefined;
    });
    const checkAccountHealth = async (jid) => {
        const number = String(jid).split('@')[0].split(':')[0];
        const info = {
            jid,
            exists: false,
            isBusiness: false,
            verifiedName: null,
            about: null,
            hasProfilePhoto: false,
            self: null,
            notes: []
        };
        const [onWa] = await sock.onWhatsApp(number).catch(() => []);
        info.exists = !!onWa?.exists;
        if (onWa?.jid) {
            info.jid = onWa.jid;
        }
        if (!info.exists) {
            info.notes.push('Nomor tidak terdaftar di WhatsApp');
            return info;
        }
        const biz = await getBusinessProfile(info.jid).catch(() => null);
        if (biz && Object.keys(biz).length) {
            info.isBusiness = true;
            info.verifiedName = biz.verifiedName || biz.business_name || biz.description || null;
        }
        const status = await fetchStatus(info.jid).catch(() => null);
        const entry = Array.isArray(status) ? status[0] : status;
        info.about = entry?.status?.status ?? entry?.status ?? null;
        const pic = await profilePictureUrl(info.jid, 'image').catch(() => null);
        info.hasProfilePhoto = !!pic;
        const cap = await sock.fetchNewChatMessageCap().catch(() => null);
        if (cap) {
            info.self = { capped: cap.capped, warned: cap.warned, unlimited: cap.unlimited, remaining: cap.remaining };
            if (cap.capped) {
                info.notes.push('Akunmu sedang di-cap untuk chat baru, rem dulu');
            }
            else if (cap.warned) {
                info.notes.push('Akunmu sudah diperingatkan soal chat baru');
            }
            else {
                info.notes.push('Akunmu sehat untuk chat baru');
            }
        }
        return info;
    };
    return {
        ...sock,
        checkAccountHealth,
        findUserId,
        serverProps,
        fetchProps,
        getServerProps,
        createCallLink,
        getBotListV2,
        messageMutex,
        receiptMutex,
        appStatePatchMutex,
        notificationMutex,
        fetchPrivacySettings,
        upsertMessage,
        appPatch,
        sendPresenceUpdate,
        presenceSubscribe,
        profilePictureUrl,
        fetchBlocklist,
        fetchStatus,
        fetchDisappearingDuration,
        updateProfilePicture,
        removeProfilePicture,
        updateProfileStatus,
        getUsername,
        setUsername,
        removeUsername,
        setUsernamePin,
        removeUsernamePin,
        checkUsernameAvailability,
        updateTextStatus,
        fetchTextStatus,
        fetchAbout,
        fetchServerLinkPreview,
        fetchUserNotices,
        updateUserNoticeStage,
        fetchOptOutList,
        updateOptOut,
        fetchPushSettings,
        updateProfileName,
        updateBlockStatus,
        reportSpam,
        updateDisableLinkPreviewsPrivacy,
        updateCallPrivacy,
        updateMessagesPrivacy,
        updateLastSeenPrivacy,
        updateOnlinePrivacy,
        updateProfilePicturePrivacy,
        updateStatusPrivacy,
        updateReadReceiptsPrivacy,
        updateGroupsAddPrivacy,
        updateDefaultDisappearingMode,
        getBusinessProfile,
        resyncAppState,
        chatModify,
        cleanDirtyBits,
        addOrEditContact,
        removeContact,
        placeholderResendCache,
        addLabel,
        addChatLabel,
        removeChatLabel,
        addMessageLabel,
        removeMessageLabel,
        star,
        addOrEditQuickReply,
        removeQuickReply
    };
};
exports.makeChatsSocket = makeChatsSocket;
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
var chats_exports = {};
__export(chats_exports, {
  buildProfilePictureQueryContent: () => buildProfilePictureQueryContent,
  makeChatsSocket: () => makeChatsSocket
});
module.exports = __toCommonJS(chats_exports);
var import_node_cache = __toESM(require("@cacheable/node-cache"));
var import_boom = require("@hapi/boom");
var import_WAProto = require("../../WAProto/index.js");
var import_Defaults = require("../Defaults/index.js");
var import_Types = require("../Types/index.js");
var import_State = require("../Types/State.js");
var import_Utils = require("../Utils/index.js");
var import_make_mutex = require("../Utils/make-mutex.js");
var import_process_message = __toESM(require("../Utils/process-message.js"));
var import_tc_token_utils = require("../Utils/tc-token-utils.js");
var import_WABinary = require("../WABinary/index.js");
var import_WAUSync = require("../WAUSync/index.js");
var import_socket = require("./socket.js");
const buildProfilePictureQueryContent = (type, tcTokenContent) => {
  const picture = { tag: "picture", attrs: { type, query: "url" } };
  if (tcTokenContent?.length) {
    picture.content = tcTokenContent;
  }
  return [picture];
};
const makeChatsSocket = (config) => {
  const { logger, markOnlineOnConnect, fireInitQueries, appStateMacVerification, shouldIgnoreJid, shouldSyncHistoryMessage, getMessage } = config;
  const sock = (0, import_socket.makeSocket)(config);
  const { ev, ws, authState, generateMessageTag, sendNode, query, signalRepository, onUnexpectedError, sendUnifiedSession, registerSocketEndHandler } = sock;
  const getLIDForPN = signalRepository.lidMapping.getLIDForPN.bind(signalRepository.lidMapping);
  let privacySettings;
  const serverProps = {
    /** AB prop 10518: gate tctoken on 1:1 messages. Default true (safe: avoids 463). */
    privacyTokenOn1to1: true,
    /** AB prop 9666: gate tctoken on profile picture IQs. WA Web default: true. */
    profilePicPrivacyToken: true,
    /** AB prop 14303: issue tctokens to LID instead of PN. WA Web default: false. */
    lidTrustedTokenIssueToLid: false
  };
  let syncState = import_State.SyncState.Connecting;
  const messageMutex = (0, import_make_mutex.makeMutex)();
  const receiptMutex = (0, import_make_mutex.makeMutex)();
  const appStatePatchMutex = (0, import_make_mutex.makeMutex)();
  const notificationMutex = (0, import_make_mutex.makeMutex)();
  let awaitingSyncTimeout;
  const historySyncStatus = {
    initialBootstrapComplete: false,
    recentSyncComplete: false
  };
  let historySyncPausedTimeout;
  const blockedCollections = /* @__PURE__ */ new Set();
  const placeholderResendCache = config.placeholderResendCache || new import_node_cache.default({
    stdTTL: import_Defaults.DEFAULT_CACHE_TTLS.MSG_RETRY,
    // 1 hour
    useClones: false
  });
  const getAppStateSyncKey = async (keyId) => {
    const { [keyId]: key } = await authState.keys.get("app-state-sync-key", [keyId]);
    return key;
  };
  const fetchPrivacySettings = async (force = false) => {
    if (!privacySettings || force) {
      const { content } = await query({
        tag: "iq",
        attrs: {
          xmlns: "privacy",
          to: import_WABinary.S_WHATSAPP_NET,
          type: "get"
        },
        content: [{ tag: "privacy", attrs: {} }]
      });
      privacySettings = (0, import_WABinary.reduceBinaryNodeToDictionary)(content?.[0], "category");
    }
    return privacySettings;
  };
  const privacyQuery = async (name, value) => {
    await query({
      tag: "iq",
      attrs: {
        xmlns: "privacy",
        to: import_WABinary.S_WHATSAPP_NET,
        type: "set"
      },
      content: [
        {
          tag: "privacy",
          attrs: {},
          content: [
            {
              tag: "category",
              attrs: { name, value }
            }
          ]
        }
      ]
    });
  };
  const updateMessagesPrivacy = async (value) => {
    await privacyQuery("messages", value);
  };
  const updateCallPrivacy = async (value) => {
    await privacyQuery("calladd", value);
  };
  const updateLastSeenPrivacy = async (value) => {
    await privacyQuery("last", value);
  };
  const updateOnlinePrivacy = async (value) => {
    await privacyQuery("online", value);
  };
  const updateProfilePicturePrivacy = async (value) => {
    await privacyQuery("profile", value);
  };
  const updateStatusPrivacy = async (value) => {
    await privacyQuery("status", value);
  };
  const updateReadReceiptsPrivacy = async (value) => {
    await privacyQuery("readreceipts", value);
  };
  const updateGroupsAddPrivacy = async (value) => {
    await privacyQuery("groupadd", value);
  };
  const updateDefaultDisappearingMode = async (duration) => {
    await query({
      tag: "iq",
      attrs: {
        xmlns: "disappearing_mode",
        to: import_WABinary.S_WHATSAPP_NET,
        type: "set"
      },
      content: [
        {
          tag: "disappearing_mode",
          attrs: {
            duration: duration.toString()
          }
        }
      ]
    });
  };
  const getBotListV2 = async () => {
    const resp = await query({
      tag: "iq",
      attrs: {
        xmlns: "bot",
        to: import_WABinary.S_WHATSAPP_NET,
        type: "get"
      },
      content: [
        {
          tag: "bot",
          attrs: {
            v: "2"
          }
        }
      ]
    });
    const botNode = (0, import_WABinary.getBinaryNodeChild)(resp, "bot");
    const botList = [];
    for (const section of (0, import_WABinary.getBinaryNodeChildren)(botNode, "section")) {
      if (section.attrs.type === "all") {
        for (const bot of (0, import_WABinary.getBinaryNodeChildren)(section, "bot")) {
          botList.push({
            jid: bot.attrs.jid,
            personaId: bot.attrs["persona_id"]
          });
        }
      }
    }
    return botList;
  };
  const fetchStatus = async (...jids) => {
    const usyncQuery = new import_WAUSync.USyncQuery().withStatusProtocol();
    for (const jid of jids) {
      usyncQuery.withUser(new import_WAUSync.USyncUser().withId(jid));
    }
    const result = await sock.executeUSyncQuery(usyncQuery);
    if (result) {
      return result.list;
    }
  };
  const fetchDisappearingDuration = async (...jids) => {
    const usyncQuery = new import_WAUSync.USyncQuery().withDisappearingModeProtocol();
    for (const jid of jids) {
      usyncQuery.withUser(new import_WAUSync.USyncUser().withId(jid));
    }
    const result = await sock.executeUSyncQuery(usyncQuery);
    if (result) {
      return result.list;
    }
  };
  const updateProfilePicture = async (jid, content, dimensions) => {
    let targetJid;
    if (!jid) {
      throw new import_boom.Boom("Illegal no-jid profile update. Please specify either your ID or the ID of the chat you wish to update");
    }
    if ((0, import_WABinary.jidNormalizedUser)(jid) !== (0, import_WABinary.jidNormalizedUser)(authState.creds.me.id)) {
      targetJid = (0, import_WABinary.jidNormalizedUser)(jid);
    } else {
      targetJid = void 0;
    }
    const { img } = await (0, import_Utils.generateProfilePicture)(content, dimensions);
    await query({
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        type: "set",
        xmlns: "w:profile:picture",
        ...targetJid ? { target: targetJid } : {}
      },
      content: [
        {
          tag: "picture",
          attrs: { type: "image" },
          content: img
        }
      ]
    });
  };
  const removeProfilePicture = async (jid) => {
    let targetJid;
    if (!jid) {
      throw new import_boom.Boom("Illegal no-jid profile update. Please specify either your ID or the ID of the chat you wish to update");
    }
    if ((0, import_WABinary.jidNormalizedUser)(jid) !== (0, import_WABinary.jidNormalizedUser)(authState.creds.me.id)) {
      targetJid = (0, import_WABinary.jidNormalizedUser)(jid);
    } else {
      targetJid = void 0;
    }
    await query({
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        type: "set",
        xmlns: "w:profile:picture",
        ...targetJid ? { target: targetJid } : {}
      }
    });
  };
  const updateProfileStatus = async (status) => {
    await query({
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        type: "set",
        xmlns: "status"
      },
      content: [
        {
          tag: "status",
          attrs: {},
          content: Buffer.from(status, "utf-8")
        }
      ]
    });
  };
  const updateProfileName = async (name) => {
    await chatModify({ pushNameSetting: name }, "");
  };
  const fetchBlocklist = async () => {
    const result = await query({
      tag: "iq",
      attrs: {
        xmlns: "blocklist",
        to: import_WABinary.S_WHATSAPP_NET,
        type: "get"
      }
    });
    const listNode = (0, import_WABinary.getBinaryNodeChild)(result, "list");
    return (0, import_WABinary.getBinaryNodeChildren)(listNode, "item").map((n) => n.attrs.jid);
  };
  const updateBlockStatus = async (jid, action) => {
    const normalizedJid = (0, import_WABinary.jidNormalizedUser)(jid);
    let lid;
    let pn_jid;
    if ((0, import_WABinary.isLidUser)(normalizedJid) || (0, import_WABinary.isHostedLidUser)(normalizedJid)) {
      lid = normalizedJid;
      if (action === "block") {
        const pn = await signalRepository.lidMapping.getPNForLID(normalizedJid);
        if (!pn) {
          throw new import_boom.Boom(`Unable to resolve PN JID for LID: ${jid}`, { statusCode: 400 });
        }
        pn_jid = (0, import_WABinary.jidNormalizedUser)(pn);
      }
    } else if ((0, import_WABinary.isPnUser)(normalizedJid) || (0, import_WABinary.isHostedPnUser)(normalizedJid)) {
      const mapped = await signalRepository.lidMapping.getLIDForPN(normalizedJid);
      if (!mapped) {
        throw new import_boom.Boom(`Unable to resolve LID for PN JID: ${jid}`, { statusCode: 400 });
      }
      lid = mapped;
      if (action === "block") {
        pn_jid = (0, import_WABinary.jidNormalizedUser)(normalizedJid);
      }
    } else {
      throw new import_boom.Boom(`Invalid jid: ${jid}`, { statusCode: 400 });
    }
    const itemAttrs = {
      action,
      jid: lid
    };
    if (action === "block") {
      if (!pn_jid) {
        throw new import_boom.Boom(`pn_jid required for block: ${jid}`, { statusCode: 400 });
      }
      itemAttrs.pn_jid = pn_jid;
    }
    await query({
      tag: "iq",
      attrs: {
        xmlns: "blocklist",
        to: import_WABinary.S_WHATSAPP_NET,
        type: "set"
      },
      content: [
        {
          tag: "item",
          attrs: itemAttrs
        }
      ]
    });
  };
  const getBusinessProfile = async (jid) => {
    const results = await query({
      tag: "iq",
      attrs: {
        to: "s.whatsapp.net",
        xmlns: "w:biz",
        type: "get"
      },
      content: [
        {
          tag: "business_profile",
          attrs: { v: "244" },
          content: [
            {
              tag: "profile",
              attrs: { jid }
            }
          ]
        }
      ]
    });
    const profileNode = (0, import_WABinary.getBinaryNodeChild)(results, "business_profile");
    const profiles = (0, import_WABinary.getBinaryNodeChild)(profileNode, "profile");
    if (profiles) {
      const address = (0, import_WABinary.getBinaryNodeChild)(profiles, "address");
      const description = (0, import_WABinary.getBinaryNodeChild)(profiles, "description");
      const website = (0, import_WABinary.getBinaryNodeChild)(profiles, "website");
      const email = (0, import_WABinary.getBinaryNodeChild)(profiles, "email");
      const category = (0, import_WABinary.getBinaryNodeChild)((0, import_WABinary.getBinaryNodeChild)(profiles, "categories"), "category");
      const businessHours = (0, import_WABinary.getBinaryNodeChild)(profiles, "business_hours");
      const businessHoursConfig = businessHours ? (0, import_WABinary.getBinaryNodeChildren)(businessHours, "business_hours_config") : void 0;
      const websiteStr = website?.content?.toString();
      return {
        wid: profiles.attrs?.jid,
        address: address?.content?.toString(),
        description: description?.content?.toString() || "",
        website: websiteStr ? [websiteStr] : [],
        email: email?.content?.toString(),
        category: category?.content?.toString(),
        business_hours: {
          timezone: businessHours?.attrs?.timezone,
          business_config: businessHoursConfig?.map(({ attrs }) => attrs)
        }
      };
    }
  };
  const cleanDirtyBits = async (type, fromTimestamp) => {
    logger.info({ fromTimestamp }, "clean dirty bits " + type);
    await sendNode({
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        type: "set",
        xmlns: "urn:xmpp:whatsapp:dirty",
        id: generateMessageTag()
      },
      content: [
        {
          tag: "clean",
          attrs: {
            type,
            ...fromTimestamp ? { timestamp: fromTimestamp.toString() } : null
          }
        }
      ]
    });
  };
  const newAppStateChunkHandler = (isInitialSync) => {
    return {
      onMutation(mutation) {
        (0, import_Utils.processSyncAction)(mutation, ev, authState.creds.me, isInitialSync ? { accountSettings: authState.creds.accountSettings } : void 0, logger);
      }
    };
  };
  const resyncAppState = ev.createBufferedFunction(async (collections, isInitialSync) => {
    const appStateSyncKeyCache = /* @__PURE__ */ new Map();
    const getCachedAppStateSyncKey = async (keyId) => {
      if (appStateSyncKeyCache.has(keyId)) {
        return appStateSyncKeyCache.get(keyId) ?? void 0;
      }
      const key = await getAppStateSyncKey(keyId);
      appStateSyncKeyCache.set(keyId, key ?? null);
      return key;
    };
    const initialVersionMap = {};
    const globalMutationMap = {};
    await authState.keys.transaction(async () => {
      const collectionsToHandle = new Set(collections);
      const attemptsMap = {};
      const forceSnapshotCollections = /* @__PURE__ */ new Set();
      while (collectionsToHandle.size) {
        const states = {};
        const nodes = [];
        for (const name of collectionsToHandle) {
          const result2 = await authState.keys.get("app-state-sync-version", [name]);
          let state = result2[name];
          if (state) {
            state = (0, import_Utils.ensureLTHashStateVersion)(state);
            if (typeof initialVersionMap[name] === "undefined") {
              initialVersionMap[name] = state.version;
            }
          } else {
            state = (0, import_Utils.newLTHashState)();
          }
          states[name] = state;
          const shouldForceSnapshot = forceSnapshotCollections.has(name);
          if (shouldForceSnapshot) {
            forceSnapshotCollections.delete(name);
          }
          logger.info(`resyncing ${name} from v${state.version}${shouldForceSnapshot ? " (forcing snapshot)" : ""}`);
          nodes.push({
            tag: "collection",
            attrs: {
              name,
              version: state.version.toString(),
              // return snapshot if syncing from scratch or forcing after a failed attempt
              return_snapshot: (shouldForceSnapshot || !state.version).toString()
            }
          });
        }
        const result = await query({
          tag: "iq",
          attrs: {
            to: import_WABinary.S_WHATSAPP_NET,
            xmlns: "w:sync:app:state",
            type: "set"
          },
          content: [
            {
              tag: "sync",
              attrs: {},
              content: nodes
            }
          ]
        });
        const decoded = await (0, import_Utils.extractSyncdPatches)(result, config?.options);
        for (const key in decoded) {
          const name = key;
          const { patches, hasMorePatches, snapshot } = decoded[name];
          try {
            if (snapshot) {
              const { state: newState, mutationMap } = await (0, import_Utils.decodeSyncdSnapshot)(name, snapshot, getCachedAppStateSyncKey, initialVersionMap[name], appStateMacVerification.snapshot, logger);
              states[name] = newState;
              Object.assign(globalMutationMap, mutationMap);
              logger.info(`restored state of ${name} from snapshot to v${newState.version} with mutations`);
              await authState.keys.set({ "app-state-sync-version": { [name]: newState } });
            }
            if (patches.length) {
              const { state: newState, mutationMap } = await (0, import_Utils.decodePatches)(name, patches, states[name], getCachedAppStateSyncKey, config.options, initialVersionMap[name], logger, appStateMacVerification.patch);
              await authState.keys.set({ "app-state-sync-version": { [name]: newState } });
              logger.info(`synced ${name} to v${newState.version}`);
              initialVersionMap[name] = newState.version;
              Object.assign(globalMutationMap, mutationMap);
            }
            if (hasMorePatches) {
              logger.info(`${name} has more patches...`);
            } else {
              collectionsToHandle.delete(name);
            }
          } catch (error) {
            attemptsMap[name] = (attemptsMap[name] || 0) + 1;
            const logData = {
              name,
              attempt: attemptsMap[name],
              version: states[name].version,
              statusCode: error.output?.statusCode,
              errorType: error.name,
              error: error.stack
            };
            if ((0, import_Utils.isMissingKeyError)(error) && attemptsMap[name] >= import_Utils.MAX_SYNC_ATTEMPTS) {
              logger.warn(logData, `${name} blocked on missing key from v${states[name].version}, parking after ${attemptsMap[name]} attempts`);
              blockedCollections.add(name);
              collectionsToHandle.delete(name);
            } else if ((0, import_Utils.isMissingKeyError)(error)) {
              logger.info(logData, `${name} blocked on missing key from v${states[name].version}, retrying with snapshot`);
              forceSnapshotCollections.add(name);
            } else if ((0, import_Utils.isAppStateSyncIrrecoverable)(error, attemptsMap[name])) {
              logger.warn(logData, `failed to sync ${name} from v${states[name].version}, giving up`);
              collectionsToHandle.delete(name);
            } else {
              logger.info(logData, `failed to sync ${name} from v${states[name].version}, forcing snapshot retry`);
              forceSnapshotCollections.add(name);
            }
          }
        }
      }
    }, authState?.creds?.me?.id || "resync-app-state");
    const { onMutation } = newAppStateChunkHandler(isInitialSync);
    for (const key in globalMutationMap) {
      onMutation(globalMutationMap[key]);
    }
  });
  const profilePictureUrl = async (jid, type = "preview", timeoutMs) => {
    const normalizedJid = (0, import_WABinary.jidNormalizedUser)(jid);
    const isUserJid = (0, import_WABinary.isPnUser)(normalizedJid) || (0, import_WABinary.isLidUser)(normalizedJid);
    const me = authState.creds.me;
    const isSelf = me && (normalizedJid === (0, import_WABinary.jidNormalizedUser)(me.id) || me.lid && normalizedJid === (0, import_WABinary.jidNormalizedUser)(me.lid));
    let tcTokenContent;
    if (serverProps.profilePicPrivacyToken && isUserJid && !isSelf) {
      tcTokenContent = await (0, import_tc_token_utils.buildTcTokenFromJid)({
        authState,
        jid: normalizedJid,
        getLIDForPN
      });
    }
    jid = (0, import_WABinary.jidNormalizedUser)(jid);
    const result = await query({
      tag: "iq",
      attrs: {
        target: jid,
        to: import_WABinary.S_WHATSAPP_NET,
        type: "get",
        xmlns: "w:profile:picture"
      },
      content: buildProfilePictureQueryContent(type, tcTokenContent)
    }, timeoutMs);
    const child = (0, import_WABinary.getBinaryNodeChild)(result, "picture");
    return child?.attrs?.url;
  };
  const createCallLink = async (type, event, timeoutMs) => {
    const result = await query({
      tag: "call",
      attrs: {
        id: generateMessageTag(),
        to: "@call"
      },
      content: [
        {
          tag: "link_create",
          attrs: { media: type },
          content: event ? [{ tag: "event", attrs: { start_time: String(event.startTime) } }] : void 0
        }
      ]
    }, timeoutMs);
    const child = (0, import_WABinary.getBinaryNodeChild)(result, "link_create");
    return child?.attrs?.token;
  };
  const sendPresenceUpdate = async (type, toJid) => {
    const me = authState.creds.me;
    const isAvailableType = type === "available";
    if (isAvailableType || type === "unavailable") {
      if (!me.name) {
        logger.warn("no name present, ignoring presence update request...");
        return;
      }
      ev.emit("connection.update", { isOnline: isAvailableType });
      if (isAvailableType) {
        void sendUnifiedSession();
      }
      await sendNode({
        tag: "presence",
        attrs: {
          name: me.name.replace(/@/g, ""),
          type
        }
      });
    } else {
      const { server } = (0, import_WABinary.jidDecode)(toJid);
      const isLid = server === "lid";
      await sendNode({
        tag: "chatstate",
        attrs: {
          from: isLid ? me.lid : me.id,
          to: toJid
        },
        content: [
          {
            tag: type === "recording" ? "composing" : type,
            attrs: type === "recording" ? { media: "audio" } : {}
          }
        ]
      });
    }
  };
  const presenceSubscribe = async (toJid) => {
    const normalizedToJid = (0, import_WABinary.jidNormalizedUser)(toJid);
    const isUserJid = (0, import_WABinary.isPnUser)(normalizedToJid) || (0, import_WABinary.isLidUser)(normalizedToJid);
    const tcTokenContent = isUserJid ? await (0, import_tc_token_utils.buildTcTokenFromJid)({ authState, jid: normalizedToJid, getLIDForPN }) : void 0;
    return sendNode({
      tag: "presence",
      attrs: {
        to: toJid,
        id: generateMessageTag(),
        type: "subscribe"
      },
      content: tcTokenContent
    });
  };
  const handlePresenceUpdate = ({ tag, attrs, content }) => {
    let presence;
    const jid = attrs.from;
    const participant = attrs.participant || attrs.from;
    if (shouldIgnoreJid(jid) && jid !== import_WABinary.S_WHATSAPP_NET) {
      return;
    }
    if (tag === "presence") {
      presence = {
        lastKnownPresence: attrs.type === "unavailable" ? "unavailable" : "available",
        lastSeen: attrs.last && attrs.last !== "deny" ? +attrs.last : void 0,
        groupOnlineCount: attrs.count ? +attrs.count : void 0
      };
    } else if (Array.isArray(content)) {
      const [firstChild] = content;
      let type = firstChild.tag;
      if (type === "paused") {
        type = "available";
      }
      if (firstChild.attrs?.media === "audio") {
        type = "recording";
      }
      presence = { lastKnownPresence: type };
    } else {
      logger.error({ tag, attrs, content }, "recv invalid presence node");
    }
    if (presence) {
      ev.emit("presence.update", { id: jid, presences: { [participant]: presence } });
    }
  };
  const appPatch = async (patchCreate) => {
    const name = patchCreate.type;
    const myAppStateKeyId = authState.creds.myAppStateKeyId;
    if (!myAppStateKeyId) {
      throw new import_boom.Boom("App state key not present!", { statusCode: 400 });
    }
    let initial;
    let encodeResult;
    await appStatePatchMutex.mutex(async () => {
      await authState.keys.transaction(async () => {
        logger.debug({ patch: patchCreate }, "applying app patch");
        await resyncAppState([name], false);
        const { [name]: currentSyncVersion } = await authState.keys.get("app-state-sync-version", [name]);
        initial = currentSyncVersion ? (0, import_Utils.ensureLTHashStateVersion)(currentSyncVersion) : (0, import_Utils.newLTHashState)();
        encodeResult = await (0, import_Utils.encodeSyncdPatch)(patchCreate, myAppStateKeyId, initial, getAppStateSyncKey);
        const { patch, state } = encodeResult;
        const node = {
          tag: "iq",
          attrs: {
            to: import_WABinary.S_WHATSAPP_NET,
            type: "set",
            xmlns: "w:sync:app:state"
          },
          content: [
            {
              tag: "sync",
              attrs: {},
              content: [
                {
                  tag: "collection",
                  attrs: {
                    name,
                    version: (state.version - 1).toString(),
                    return_snapshot: "false"
                  },
                  content: [
                    {
                      tag: "patch",
                      attrs: {},
                      content: import_WAProto.proto.SyncdPatch.encode(patch).finish()
                    }
                  ]
                }
              ]
            }
          ]
        };
        await query(node);
        await authState.keys.set({ "app-state-sync-version": { [name]: state } });
      }, authState?.creds?.me?.id || "app-patch");
    });
    if (config.emitOwnEvents) {
      const { onMutation } = newAppStateChunkHandler(false);
      const { mutationMap } = await (0, import_Utils.decodePatches)(name, [{ ...encodeResult.patch, version: { version: encodeResult.state.version } }], initial, getAppStateSyncKey, config.options, void 0, logger);
      for (const key in mutationMap) {
        onMutation(mutationMap[key]);
      }
    }
  };
  const fetchProps = async () => {
    const resultNode = await query({
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        xmlns: "abt",
        type: "get"
      },
      content: [
        {
          tag: "props",
          attrs: {
            protocol: "1",
            ...authState?.creds?.lastPropHash ? { hash: authState.creds.lastPropHash } : {}
          }
        }
      ]
    });
    const propsNode = (0, import_WABinary.getBinaryNodeChild)(resultNode, "props");
    let props = {};
    if (propsNode) {
      if (propsNode.attrs?.hash) {
        authState.creds.lastPropHash = propsNode?.attrs?.hash;
        ev.emit("creds.update", authState.creds);
      }
      props = (0, import_WABinary.reduceBinaryNodeToDictionary)(propsNode, "prop");
    }
    const privacyTokenProp = props["10518"] ?? props["privacy_token_sending_on_all_1_on_1_messages"];
    if (privacyTokenProp !== void 0) {
      serverProps.privacyTokenOn1to1 = privacyTokenProp === "true" || privacyTokenProp === "1";
    }
    const profilePicProp = props["9666"] ?? props["profile_scraping_privacy_token_in_photo_iq"];
    if (profilePicProp !== void 0) {
      serverProps.profilePicPrivacyToken = profilePicProp === "true" || profilePicProp === "1";
    }
    const lidIssueProp = props["14303"] ?? props["lid_trusted_token_issue_to_lid"];
    if (lidIssueProp !== void 0) {
      serverProps.lidTrustedTokenIssueToLid = lidIssueProp === "true" || lidIssueProp === "1";
    }
    logger.debug({ serverProps }, "fetched props");
    return props;
  };
  const chatModify = (mod, jid) => {
    const patch = (0, import_Utils.chatModificationToAppPatch)(mod, jid);
    return appPatch(patch);
  };
  const updateDisableLinkPreviewsPrivacy = (isPreviewsDisabled) => {
    return chatModify({
      disableLinkPreviews: { isPreviewsDisabled }
    }, "");
  };
  const star = (jid, messages, star2) => {
    return chatModify({
      star: {
        messages,
        star: star2
      }
    }, jid);
  };
  const addOrEditContact = (jid, contact) => {
    return chatModify({
      contact
    }, jid);
  };
  const removeContact = (jid) => {
    return chatModify({
      contact: null
    }, jid);
  };
  const addLabel = (jid, labels) => {
    return chatModify({
      addLabel: {
        ...labels
      }
    }, jid);
  };
  const addChatLabel = (jid, labelId) => {
    return chatModify({
      addChatLabel: {
        labelId
      }
    }, jid);
  };
  const removeChatLabel = (jid, labelId) => {
    return chatModify({
      removeChatLabel: {
        labelId
      }
    }, jid);
  };
  const addMessageLabel = (jid, messageId, labelId) => {
    return chatModify({
      addMessageLabel: {
        messageId,
        labelId
      }
    }, jid);
  };
  const removeMessageLabel = (jid, messageId, labelId) => {
    return chatModify({
      removeMessageLabel: {
        messageId,
        labelId
      }
    }, jid);
  };
  const addOrEditQuickReply = (quickReply) => {
    return chatModify({
      quickReply
    }, "");
  };
  const removeQuickReply = (timestamp) => {
    return chatModify({
      quickReply: { timestamp, deleted: true }
    }, "");
  };
  const executeInitQueries = async () => {
    await Promise.all([fetchProps(), fetchBlocklist(), fetchPrivacySettings()]);
  };
  const upsertMessage = ev.createBufferedFunction(async (msg, type) => {
    ev.emit("messages.upsert", { messages: [msg], type });
    if (!!msg.pushName) {
      let jid = msg.key.fromMe ? authState.creds.me.id : msg.key.participant || msg.key.remoteJid;
      jid = (0, import_WABinary.jidNormalizedUser)(jid);
      if (!msg.key.fromMe) {
        ev.emit("contacts.update", [{ id: jid, notify: msg.pushName, verifiedName: msg.verifiedBizName }]);
      }
      if (msg.key.fromMe && msg.pushName && authState.creds.me?.name !== msg.pushName) {
        ev.emit("creds.update", { me: { ...authState.creds.me, name: msg.pushName } });
      }
    }
    const historyMsg = (0, import_Utils.getHistoryMsg)(msg.message);
    const shouldProcessHistoryMsg = historyMsg ? shouldSyncHistoryMessage(historyMsg) && import_Defaults.PROCESSABLE_HISTORY_TYPES.includes(historyMsg.syncType) : false;
    if (historyMsg && shouldProcessHistoryMsg) {
      const syncType = historyMsg.syncType;
      if (syncType === import_WAProto.proto.HistorySync.HistorySyncType.INITIAL_BOOTSTRAP && !historySyncStatus.initialBootstrapComplete) {
        historySyncStatus.initialBootstrapComplete = true;
        ev.emit("messaging-history.status", {
          syncType,
          status: "complete",
          explicit: true
        });
      }
      if (syncType === import_WAProto.proto.HistorySync.HistorySyncType.RECENT && historyMsg.progress === 100 && !historySyncStatus.recentSyncComplete) {
        historySyncStatus.recentSyncComplete = true;
        clearTimeout(historySyncPausedTimeout);
        historySyncPausedTimeout = void 0;
        ev.emit("messaging-history.status", {
          syncType,
          status: "complete",
          explicit: true
        });
      }
      if (syncType === import_WAProto.proto.HistorySync.HistorySyncType.RECENT && !historySyncStatus.recentSyncComplete) {
        clearTimeout(historySyncPausedTimeout);
        historySyncPausedTimeout = setTimeout(() => {
          if (!historySyncStatus.recentSyncComplete) {
            historySyncStatus.recentSyncComplete = true;
            ev.emit("messaging-history.status", {
              syncType: import_WAProto.proto.HistorySync.HistorySyncType.RECENT,
              status: "paused",
              explicit: false
            });
          }
          historySyncPausedTimeout = void 0;
        }, import_Defaults.HISTORY_SYNC_PAUSED_TIMEOUT_MS);
      }
    }
    if (historyMsg && syncState === import_State.SyncState.AwaitingInitialSync) {
      if (awaitingSyncTimeout) {
        clearTimeout(awaitingSyncTimeout);
        awaitingSyncTimeout = void 0;
      }
      if (shouldProcessHistoryMsg) {
        syncState = import_State.SyncState.Syncing;
        logger.info("Transitioned to Syncing state");
      } else {
        syncState = import_State.SyncState.Online;
        logger.info("History sync skipped, transitioning to Online state and flushing buffer");
        ev.flush();
      }
    }
    const doAppStateSync = async () => {
      if (syncState === import_State.SyncState.Syncing) {
        blockedCollections.clear();
        logger.info("Doing app state sync");
        await resyncAppState(import_Types.ALL_WA_PATCH_NAMES, true);
        syncState = import_State.SyncState.Online;
        logger.info("App state sync complete, transitioning to Online state and flushing buffer");
        ev.flush();
        const accountSyncCounter = (authState.creds.accountSyncCounter || 0) + 1;
        ev.emit("creds.update", { accountSyncCounter });
      }
    };
    await Promise.all([
      (async () => {
        if (shouldProcessHistoryMsg) {
          await doAppStateSync();
        }
      })(),
      (0, import_process_message.default)(msg, {
        signalRepository,
        shouldProcessHistoryMsg,
        placeholderResendCache,
        ev,
        creds: authState.creds,
        keyStore: authState.keys,
        logger,
        options: config.options,
        getMessage
      })
    ]);
    if (msg.message?.protocolMessage?.appStateSyncKeyShare && syncState === import_State.SyncState.Syncing) {
      logger.info("App state sync key arrived, triggering app state sync");
      await doAppStateSync();
    }
  });
  ws.on("CB:presence", handlePresenceUpdate);
  ws.on("CB:chatstate", handlePresenceUpdate);
  ws.on("CB:ib,,dirty", async (node) => {
    const { attrs } = (0, import_WABinary.getBinaryNodeChild)(node, "dirty");
    const type = attrs.type;
    switch (type) {
      case "account_sync":
        if (attrs.timestamp) {
          let { lastAccountSyncTimestamp } = authState.creds;
          if (lastAccountSyncTimestamp) {
            await cleanDirtyBits("account_sync", lastAccountSyncTimestamp);
          }
          lastAccountSyncTimestamp = +attrs.timestamp;
          ev.emit("creds.update", { lastAccountSyncTimestamp });
        }
        break;
      case "groups":
        break;
      default:
        logger.info({ node }, "received unknown sync");
        break;
    }
  });
  ev.on("connection.update", ({ connection, receivedPendingNotifications }) => {
    if (connection === "close") {
      blockedCollections.clear();
      clearTimeout(historySyncPausedTimeout);
      historySyncPausedTimeout = void 0;
    }
    if (connection === "open") {
      if (fireInitQueries) {
        executeInitQueries().catch((error) => onUnexpectedError(error, "init queries"));
      }
      sendPresenceUpdate(markOnlineOnConnect ? "available" : "unavailable").catch((error) => onUnexpectedError(error, "presence update requests"));
    }
    if (!receivedPendingNotifications || syncState !== import_State.SyncState.Connecting) {
      return;
    }
    historySyncStatus.initialBootstrapComplete = false;
    historySyncStatus.recentSyncComplete = false;
    clearTimeout(historySyncPausedTimeout);
    historySyncPausedTimeout = void 0;
    syncState = import_State.SyncState.AwaitingInitialSync;
    logger.info("Connection is now AwaitingInitialSync, buffering events");
    ev.buffer();
    const willSyncHistory = shouldSyncHistoryMessage(import_WAProto.proto.Message.HistorySyncNotification.create({
      syncType: import_WAProto.proto.HistorySync.HistorySyncType.RECENT
    }));
    if (!willSyncHistory) {
      logger.info("History sync is disabled by config, not waiting for notification. Transitioning to Online.");
      syncState = import_State.SyncState.Online;
      setTimeout(() => ev.flush(), 0);
      return;
    }
    if (authState.creds.accountSyncCounter > 0) {
      logger.info("Reconnection with existing sync data, skipping history sync wait. Transitioning to Online.");
      syncState = import_State.SyncState.Online;
      setTimeout(() => ev.flush(), 0);
      return;
    }
    logger.info("First connection, awaiting history sync notification with a 20s timeout.");
    if (awaitingSyncTimeout) {
      clearTimeout(awaitingSyncTimeout);
    }
    awaitingSyncTimeout = setTimeout(() => {
      if (syncState === import_State.SyncState.AwaitingInitialSync) {
        logger.warn("Timeout in AwaitingInitialSync, forcing state to Online and flushing buffer");
        syncState = import_State.SyncState.Online;
        ev.flush();
        const accountSyncCounter = (authState.creds.accountSyncCounter || 0) + 1;
        ev.emit("creds.update", { accountSyncCounter });
      }
    }, 2e4);
  });
  ev.on("creds.update", ({ myAppStateKeyId }) => {
    if (!myAppStateKeyId || blockedCollections.size === 0) {
      return;
    }
    if (syncState === import_State.SyncState.Syncing) {
      blockedCollections.clear();
      return;
    }
    const collections = [...blockedCollections];
    blockedCollections.clear();
    logger.info({ collections }, "app state sync key arrived, re-syncing blocked collections");
    resyncAppState(collections, false).catch((error) => onUnexpectedError(error, "blocked collections resync"));
  });
  ev.on("lid-mapping.update", async ({ lid, pn }) => {
    try {
      await signalRepository.lidMapping.storeLIDPNMappings([{ lid, pn }]);
    } catch (error) {
      logger.warn({ lid, pn, error }, "Failed to store LID-PN mapping");
    }
  });
  registerSocketEndHandler(() => {
    if (awaitingSyncTimeout) {
      clearTimeout(awaitingSyncTimeout);
      awaitingSyncTimeout = void 0;
    }
    if (!config.placeholderResendCache && placeholderResendCache.close) {
      placeholderResendCache.close();
    }
    syncState = import_State.SyncState.Connecting;
    privacySettings = void 0;
  });
  return {
    ...sock,
    serverProps,
    createCallLink,
    getBotListV2,
    messageMutex,
    receiptMutex,
    appStatePatchMutex,
    notificationMutex,
    fetchPrivacySettings,
    upsertMessage,
    appPatch,
    sendPresenceUpdate,
    presenceSubscribe,
    profilePictureUrl,
    fetchBlocklist,
    fetchStatus,
    fetchDisappearingDuration,
    updateProfilePicture,
    removeProfilePicture,
    updateProfileStatus,
    updateProfileName,
    updateBlockStatus,
    updateDisableLinkPreviewsPrivacy,
    updateCallPrivacy,
    updateMessagesPrivacy,
    updateLastSeenPrivacy,
    updateOnlinePrivacy,
    updateProfilePicturePrivacy,
    updateStatusPrivacy,
    updateReadReceiptsPrivacy,
    updateGroupsAddPrivacy,
    updateDefaultDisappearingMode,
    getBusinessProfile,
    resyncAppState,
    chatModify,
    cleanDirtyBits,
    addOrEditContact,
    removeContact,
    placeholderResendCache,
    addLabel,
    addChatLabel,
    removeChatLabel,
    addMessageLabel,
    removeMessageLabel,
    star,
    addOrEditQuickReply,
    removeQuickReply
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildProfilePictureQueryContent,
  makeChatsSocket
});
>>>>>>> origin/main
