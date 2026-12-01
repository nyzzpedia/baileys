<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeSocket = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const url_1 = require("url");
const util_1 = require("util");
const index_js_1 = require("../../WAProto/index.js");
const index_js_2 = require("../Defaults/index.js");
const index_js_3 = require("../Types/index.js");
const index_js_4 = require("../Types/index.js");
const index_js_5 = require("../Utils/index.js");
const index_js_6 = require("../WABinary/index.js");
const BinaryInfo_js_1 = require("../WAM/BinaryInfo.js");
const index_js_7 = require("../WAUSync/index.js");
const index_js_8 = require("./Client/index.js");
const mex_js_1 = require("./mex.js");
const makeSocket = (config) => {
    const { waWebSocketUrl, connectTimeoutMs, logger, keepAliveIntervalMs, browser, auth: authState, printQRInTerminal, defaultQueryTimeoutMs, transactionOpts, qrTimeout, pairingCodeTimeoutMs, makeSignalRepository } = config;
    const publicWAMBuffer = new BinaryInfo_js_1.BinaryInfo();
    let serverTimeOffsetMs = 0;
    const uqTagId = (0, index_js_5.generateMdTagPrefix)();
    const generateMessageTag = () => `${uqTagId}${epoch++}`;
    if (printQRInTerminal) {
        logger.warn({}, '⚠️ The printQRInTerminal option has been deprecated. You will no longer receive QR codes in the terminal automatically. Please listen to the connection.update event yourself and handle the QR your way. You can remove this message by removing this opttion. This message will be removed in a future version.');
    }
    if (browser[1].toLocaleLowerCase().includes('android')) {
        logger.warn('⚠️ Using the Android browser is experimental and may lead to unexpected behavior. Use at your own risk.');
    }
    const syncDisabled = index_js_2.PROCESSABLE_HISTORY_TYPES.map(syncType => config.shouldSyncHistoryMessage({ syncType })).filter(x => x === false)
        .length === index_js_2.PROCESSABLE_HISTORY_TYPES.length;
    if (syncDisabled) {
        logger.warn('⚠️ DANGER: DISABLING ALL SYNC BY shouldSyncHistoryMsg PREVENTS BAILEYS FROM ACCESSING INITIAL LID MAPPINGS, LEADING TO INSTABILIY AND SESSION ERRORS');
    }
    const url = typeof waWebSocketUrl === 'string' ? new url_1.URL(waWebSocketUrl) : waWebSocketUrl;
    if (config.mobile || url.protocol === 'tcp:') {
        throw new boom_1.Boom('Mobile API is not supported anymore', { statusCode: index_js_4.DisconnectReason.loggedOut });
    }
    if (url.protocol === 'wss' && authState?.creds?.routingInfo) {
        url.searchParams.append('ED', authState.creds.routingInfo.toString('base64url'));
    }
    const ephemeralKeyPair = index_js_5.Curve.generateKeyPair();
    const noise = (0, index_js_5.makeNoiseHandler)({
        keyPair: ephemeralKeyPair,
        NOISE_HEADER: index_js_2.NOISE_WA_HEADER,
        logger,
        routingInfo: authState?.creds?.routingInfo
    });
    const ws = new index_js_8.WebSocketClient(url, config);
    ws.connect();
    const sendPromise = (0, util_1.promisify)(ws.send);
    const sendRawMessage = async (data) => {
        if (!ws.isOpen) {
            throw new boom_1.Boom('Connection Closed', { statusCode: index_js_4.DisconnectReason.connectionClosed });
        }
        const bytes = noise.encodeFrame(data);
        await (0, index_js_5.promiseTimeout)(connectTimeoutMs, async (resolve, reject) => {
            try {
                await sendPromise.call(ws, bytes);
                resolve();
            }
            catch (error) {
                reject(error);
            }
        });
    };
    const sendNode = (frame) => {
        if (logger.level === 'trace') {
            logger.trace({ xml: (0, index_js_6.binaryNodeToString)(frame), msg: 'xml send' });
        }
        const buff = (0, index_js_6.encodeBinaryNode)(frame);
        return sendRawMessage(buff);
    };
    const waitForMessage = async (msgId, timeoutMs = defaultQueryTimeoutMs) => {
        let onRecv;
        let onErr;
        try {
            const result = await (0, index_js_5.promiseTimeout)(timeoutMs, (resolve, reject) => {
                onRecv = data => {
                    resolve(data);
                };
                onErr = err => {
                    reject(err ||
                        new boom_1.Boom('Connection Closed', {
                            statusCode: index_js_4.DisconnectReason.connectionClosed
                        }));
                };
                ws.on(`TAG:${msgId}`, onRecv);
                ws.on('close', onErr);
                ws.on('error', onErr);
                return () => reject(new boom_1.Boom('Query Cancelled'));
            });
            return result;
        }
        catch (error) {
            if (error instanceof boom_1.Boom && error.output?.statusCode === index_js_4.DisconnectReason.timedOut) {
                logger?.warn?.({ msgId }, 'timed out waiting for message');
                return undefined;
            }
            throw error;
        }
        finally {
            if (onRecv)
                ws.off(`TAG:${msgId}`, onRecv);
            if (onErr) {
                ws.off('close', onErr);
                ws.off('error', onErr);
            }
        }
    };
    const query = async (node, timeoutMs) => {
        if (!node.attrs.id) {
            node.attrs.id = generateMessageTag();
        }
        const msgId = node.attrs.id;
        const result = await (0, index_js_5.promiseTimeout)(timeoutMs, async (resolve, reject) => {
            const result = waitForMessage(msgId, timeoutMs).catch(reject);
            sendNode(node)
                .then(async () => resolve(await result))
                .catch(reject);
        });
        if (result && 'tag' in result) {
            (0, index_js_6.assertNodeErrorFree)(result);
        }
        return result;
    };
    const digestKeyBundle = async () => {
        const res = await query({
            tag: 'iq',
            attrs: { to: index_js_6.S_WHATSAPP_NET, type: 'get', xmlns: 'encrypt' },
            content: [{ tag: 'digest', attrs: {} }]
        });
        const digestNode = (0, index_js_6.getBinaryNodeChild)(res, 'digest');
        if (!digestNode) {
            await uploadPreKeys();
            throw new Error('encrypt/get digest returned no digest node');
        }
    };
    const rotateSignedPreKey = async () => {
        const newId = (creds.signedPreKey.keyId || 0) + 1;
        const skey = await (0, index_js_5.signedKeyPair)(creds.signedIdentityKey, newId);
        await query({
            tag: 'iq',
            attrs: { to: index_js_6.S_WHATSAPP_NET, type: 'set', xmlns: 'encrypt' },
            content: [
                {
                    tag: 'rotate',
                    attrs: {},
                    content: [(0, index_js_5.xmppSignedPreKey)(skey)]
                }
            ]
        });
        ev.emit('creds.update', { signedPreKey: skey });
    };
    const executeUSyncQuery = async (usyncQuery) => {
        if (usyncQuery.protocols.length === 0) {
            throw new boom_1.Boom('USyncQuery must have at least one protocol');
        }
        const validUsers = usyncQuery.users;
        const userNodes = validUsers.map(user => {
            return {
                tag: 'user',
                attrs: {
                    jid: !user.phone ? user.id : undefined
                },
                content: usyncQuery.protocols.map(a => a.getUserElement(user)).filter(a => a !== null)
            };
        });
        const listNode = {
            tag: 'list',
            attrs: {},
            content: userNodes
        };
        const queryNode = {
            tag: 'query',
            attrs: {},
            content: usyncQuery.protocols.map(a => a.getQueryElement())
        };
        const iq = {
            tag: 'iq',
            attrs: {
                to: index_js_6.S_WHATSAPP_NET,
                type: 'get',
                xmlns: 'usync'
            },
            content: [
                {
                    tag: 'usync',
                    attrs: {
                        context: usyncQuery.context,
                        mode: usyncQuery.mode,
                        sid: generateMessageTag(),
                        last: 'true',
                        index: '0'
                    },
                    content: [queryNode, listNode]
                }
            ]
        };
        const result = await query(iq);
        return usyncQuery.parseUSyncQueryResult(result);
    };
    const onWhatsApp = async (...phoneNumber) => {
        let usyncQuery = new index_js_7.USyncQuery();
        let contactEnabled = false;
        for (const jid of phoneNumber) {
            if ((0, index_js_6.isLidUser)(jid)) {
                logger?.warn('LIDs are not supported with onWhatsApp');
                continue;
            }
            else {
                if (!contactEnabled) {
                    contactEnabled = true;
                    usyncQuery = usyncQuery.withContactProtocol();
                }
                const phone = `+${jid.replace('+', '').split('@')[0]?.split(':')[0]}`;
                usyncQuery.withUser(new index_js_7.USyncUser().withPhone(phone));
            }
        }
        if (usyncQuery.users.length === 0) {
            return [];
        }
        const results = await executeUSyncQuery(usyncQuery);
        if (results) {
            return results.list.filter(a => !!a.contact).map(({ contact, id }) => ({ jid: id, exists: contact }));
        }
    };
    const onWhatsAppUsername = async (...usernames) => {
        let usyncQuery = new index_js_7.USyncQuery().withContactProtocol();
        let added = 0;
        for (const entry of usernames) {
            const raw = typeof entry === 'string' ? entry : entry?.username;
            const username = typeof raw === 'string' ? raw.replace(/^@/, '').trim() : '';
            if (!username) {
                continue;
            }
            const user = new index_js_7.USyncUser().withUsername(username);
            const pin = typeof entry === 'object' && entry !== null ? entry.pin ?? entry.usernameKey : undefined;
            if (pin !== undefined && pin !== null) {
                user.withUsernameKey(pin);
            }
            usyncQuery.withUser(user);
            added++;
        }
        if (added === 0) {
            return [];
        }
        const results = await executeUSyncQuery(usyncQuery);
        if (results) {
            return results.list.filter(a => !!a.contact).map(({ contact, id }) => ({ jid: id, exists: contact }));
        }
        return [];
    };
    const getUsernames = async (...jids) => {
        const list = jids.flat();
        let usyncQuery = new index_js_7.USyncQuery().withUsernameProtocol();
        let added = 0;
        for (const entry of list) {
            const value = typeof entry === 'string' ? entry : '';
            if (!value || !value.includes('@')) {
                continue;
            }
            usyncQuery.withUser(new index_js_7.USyncUser().withId((0, index_js_6.jidNormalizedUser)(value)));
            added++;
        }
        if (added === 0) {
            return [];
        }
        const results = await executeUSyncQuery(usyncQuery);
        if (results) {
            return results.list
                .filter(a => typeof a.username === 'string' && a.username.length > 0)
                .map(({ username, id }) => ({ jid: id, username }));
        }
        return [];
    };
    const pnFromLIDUSync = async (jids) => {
        const usyncQuery = new index_js_7.USyncQuery().withLIDProtocol().withContext('background');
        for (const jid of jids) {
            if ((0, index_js_6.isLidUser)(jid)) {
                logger?.warn('LID user found in LID fetch call');
                continue;
            }
            else {
                usyncQuery.withUser(new index_js_7.USyncUser().withId(jid));
            }
        }
        if (usyncQuery.users.length === 0) {
            return [];
        }
        const results = await executeUSyncQuery(usyncQuery);
        if (results) {
            return results.list.filter(a => !!a.lid).map(({ lid, id }) => ({ pn: id, lid: lid }));
        }
        return [];
    };
    const ev = (0, index_js_5.makeEventBuffer)(logger, config.maxEventListeners);
    const { creds } = authState;
    const keys = (0, index_js_5.addTransactionCapability)(authState.keys, logger, transactionOpts);
    const signalRepository = makeSignalRepository({ creds, keys }, logger, pnFromLIDUSync);
    let lastDateRecv;
    let epoch = 1;
    let keepAliveReq;
    let qrTimer;
    let closed = false;
    const socketEndHandlers = [];
    const onUnexpectedError = (err, msg) => {
        logger.error({ err }, `unexpected error in '${msg}'`);
    };
    const awaitNextMessage = async (sendMsg) => {
        if (!ws.isOpen) {
            throw new boom_1.Boom('Connection Closed', {
                statusCode: index_js_4.DisconnectReason.connectionClosed
            });
        }
        let onOpen;
        let onClose;
        const result = (0, index_js_5.promiseTimeout)(connectTimeoutMs, (resolve, reject) => {
            onOpen = resolve;
            onClose = mapWebSocketError(reject);
            ws.on('frame', onOpen);
            ws.on('close', onClose);
            ws.on('error', onClose);
        }).finally(() => {
            ws.off('frame', onOpen);
            ws.off('close', onClose);
            ws.off('error', onClose);
        });
        if (sendMsg) {
            sendRawMessage(sendMsg).catch(onClose);
        }
        return result;
    };
    const validateConnection = async () => {
        let helloMsg = {
            clientHello: { ephemeral: ephemeralKeyPair.public }
        };
        helloMsg = index_js_1.proto.HandshakeMessage.fromObject(helloMsg);
        logger.info({ browser, helloMsg }, 'connected to WA');
        const init = index_js_1.proto.HandshakeMessage.encode(helloMsg).finish();
        const result = await awaitNextMessage(init);
        const handshake = index_js_1.proto.HandshakeMessage.decode(result);
        logger.trace({ handshake }, 'handshake recv from WA');
        const keyEnc = noise.processHandshake(handshake, creds.noiseKey);
        let node;
        if (!creds.me) {
            node = (0, index_js_5.generateRegistrationNode)(creds, config);
            logger.info({ node }, 'not logged in, attempting registration...');
        }
        else {
            node = (0, index_js_5.generateLoginNode)(creds.me.id, config);
            logger.info({ node }, 'logging in...');
        }
        const payloadEnc = noise.encrypt(index_js_1.proto.ClientPayload.encode(node).finish());
        await sendRawMessage(index_js_1.proto.HandshakeMessage.encode({
            clientFinish: {
                static: keyEnc,
                payload: payloadEnc
            }
        }).finish());
        await noise.finishInit();
        startKeepAliveRequest();
    };
    const getAvailablePreKeysOnServer = async () => {
        const result = await query({
            tag: 'iq',
            attrs: {
                id: generateMessageTag(),
                xmlns: 'encrypt',
                type: 'get',
                to: index_js_6.S_WHATSAPP_NET
            },
            content: [{ tag: 'count', attrs: {} }]
        });
        const countChild = (0, index_js_6.getBinaryNodeChild)(result, 'count');
        return +countChild.attrs.value;
    };
    let uploadPreKeysPromise = null;
    const uploadPreKeys = async (count = index_js_2.MIN_PREKEY_COUNT) => {
        if (uploadPreKeysPromise) {
            logger.debug('Pre-key upload already in progress, waiting for completion');
            await uploadPreKeysPromise;
            return;
        }
        const uploadLogic = async (retryCount) => {
            logger.info({ count, retryCount }, 'uploading pre-keys');
            const node = await keys.transaction(async () => {
                logger.debug({ requestedCount: count }, 'generating pre-keys with requested count');
                const { update, node } = await (0, index_js_5.getNextPreKeysNode)({ creds, keys }, count);
                ev.emit('creds.update', update);
                return node;
            }, creds?.me?.id || 'upload-pre-keys');
            try {
                await query(node);
                logger.info({ count }, 'uploaded pre-keys successfully');
            }
            catch (uploadError) {
                logger.error({ uploadError: uploadError.toString(), count }, 'Failed to upload pre-keys to server');
                if (retryCount < 3) {
                    const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 10000);
                    logger.info(`Retrying pre-key upload in ${backoffDelay}ms`);
                    await new Promise(resolve => setTimeout(resolve, backoffDelay));
                    return uploadLogic(retryCount + 1);
                }
                throw uploadError;
            }
        };
        uploadPreKeysPromise = Promise.race([
            uploadLogic(0),
            new Promise((_, reject) => setTimeout(() => reject(new boom_1.Boom('Pre-key upload timeout', { statusCode: 408 })), index_js_2.UPLOAD_TIMEOUT))
        ]);
        try {
            await uploadPreKeysPromise;
        }
        finally {
            uploadPreKeysPromise = null;
        }
    };
    const verifyCurrentPreKeyExists = async () => {
        const currentPreKeyId = creds.nextPreKeyId - 1;
        if (currentPreKeyId <= 0) {
            return { exists: false, currentPreKeyId: 0 };
        }
        const preKeys = await keys.get('pre-key', [currentPreKeyId.toString()]);
        const exists = !!preKeys[currentPreKeyId.toString()];
        return { exists, currentPreKeyId };
    };
    const uploadPreKeysToServerIfRequired = async () => {
        try {
            let count = 0;
            const preKeyCount = await getAvailablePreKeysOnServer();
            if (preKeyCount === 0)
                count = index_js_2.INITIAL_PREKEY_COUNT;
            else
                count = index_js_2.MIN_PREKEY_COUNT;
            const { exists: currentPreKeyExists, currentPreKeyId } = await verifyCurrentPreKeyExists();
            logger.info(`${preKeyCount} pre-keys found on server`);
            logger.info(`Current prekey ID: ${currentPreKeyId}, exists in storage: ${currentPreKeyExists}`);
            const lowServerCount = preKeyCount <= count;
            const missingCurrentPreKey = !currentPreKeyExists && currentPreKeyId > 0;
            const shouldUpload = lowServerCount || missingCurrentPreKey;
            if (shouldUpload) {
                const reasons = [];
                if (lowServerCount)
                    reasons.push(`server count low (${preKeyCount})`);
                if (missingCurrentPreKey)
                    reasons.push(`current prekey ${currentPreKeyId} missing from storage`);
                logger.info(`Uploading PreKeys due to: ${reasons.join(', ')}`);
                await uploadPreKeys(count);
            }
            else {
                logger.info(`PreKey validation passed - Server: ${preKeyCount}, Current prekey ${currentPreKeyId} exists`);
            }
        }
        catch (error) {
            logger.error({ error }, 'Failed to check/upload pre-keys during initialization');
        }
    };
    const onMessageReceived = async (data) => {
        await noise.decodeFrame(data, frame => {
            lastDateRecv = new Date();
            let anyTriggered = false;
            anyTriggered = ws.emit('frame', frame);
            if (!(frame instanceof Uint8Array)) {
                const msgId = frame.attrs.id;
                if (logger.level === 'trace') {
                    logger.trace({ xml: (0, index_js_6.binaryNodeToString)(frame), msg: 'recv xml' });
                }
                anyTriggered = ws.emit(`${index_js_2.DEF_TAG_PREFIX}${msgId}`, frame) || anyTriggered;
                const l0 = frame.tag;
                const l1 = frame.attrs || {};
                const l2 = Array.isArray(frame.content) ? frame.content[0]?.tag : '';
                for (const key of Object.keys(l1)) {
                    anyTriggered = ws.emit(`${index_js_2.DEF_CALLBACK_PREFIX}${l0},${key}:${l1[key]},${l2}`, frame) || anyTriggered;
                    anyTriggered = ws.emit(`${index_js_2.DEF_CALLBACK_PREFIX}${l0},${key}:${l1[key]}`, frame) || anyTriggered;
                    anyTriggered = ws.emit(`${index_js_2.DEF_CALLBACK_PREFIX}${l0},${key}`, frame) || anyTriggered;
                }
                anyTriggered = ws.emit(`${index_js_2.DEF_CALLBACK_PREFIX}${l0},,${l2}`, frame) || anyTriggered;
                anyTriggered = ws.emit(`${index_js_2.DEF_CALLBACK_PREFIX}${l0}`, frame) || anyTriggered;
                if (!anyTriggered && logger.level === 'debug') {
                    logger.debug({ unhandled: true, msgId, fromMe: false, frame }, 'communication recv');
                }
            }
        });
    };
    const end = async (error) => {
        if (closed) {
            logger.trace({ trace: error?.stack }, 'connection already closed');
            return;
        }
        closed = true;
        logger.info({ trace: error?.stack }, error ? 'connection errored' : 'connection closed');
        clearInterval(keepAliveReq);
        clearTimeout(qrTimer);
        ws.removeAllListeners('close');
        ws.removeAllListeners('open');
        ws.removeAllListeners('message');
        signalRepository.close?.();
        if (!ws.isClosed && !ws.isClosing) {
            try {
                await ws.close();
            }
            catch { }
        }
        for (const handler of socketEndHandlers) {
            try {
                await handler(error);
            }
            catch (err) {
                logger.error({ err }, 'error in socket end handler');
            }
        }
        ev.emit('connection.update', {
            connection: 'close',
            lastDisconnect: {
                error,
                date: new Date()
            }
        });
        ev.removeAllListeners('connection.update');
        ev.destroy();
    };
    const waitForSocketOpen = async () => {
        if (ws.isOpen) {
            return;
        }
        if (ws.isClosed || ws.isClosing) {
            throw new boom_1.Boom('Connection Closed', { statusCode: index_js_4.DisconnectReason.connectionClosed });
        }
        let onOpen;
        let onClose;
        await new Promise((resolve, reject) => {
            onOpen = () => resolve(undefined);
            onClose = mapWebSocketError(reject);
            ws.on('open', onOpen);
            ws.on('close', onClose);
            ws.on('error', onClose);
        }).finally(() => {
            ws.off('open', onOpen);
            ws.off('close', onClose);
            ws.off('error', onClose);
        });
    };
    const startKeepAliveRequest = () => (keepAliveReq = setInterval(() => {
        if (!lastDateRecv) {
            lastDateRecv = new Date();
        }
        const diff = Date.now() - lastDateRecv.getTime();
        if (diff > keepAliveIntervalMs + 5000) {
            void end(new boom_1.Boom('Connection was lost', { statusCode: index_js_4.DisconnectReason.connectionLost }));
        }
        else if (ws.isOpen) {
            query({
                tag: 'iq',
                attrs: {
                    id: generateMessageTag(),
                    to: index_js_6.S_WHATSAPP_NET,
                    type: 'get',
                    xmlns: 'w:p'
                },
                content: [{ tag: 'ping', attrs: {} }]
            }).catch(err => {
                logger.error({ trace: err.stack }, 'error in sending keep alive');
            });
        }
        else {
            logger.warn('keep alive called when WS not open');
        }
    }, keepAliveIntervalMs));
    const sendPassiveIq = (tag) => query({
        tag: 'iq',
        attrs: {
            to: index_js_6.S_WHATSAPP_NET,
            xmlns: 'passive',
            type: 'set'
        },
        content: [{ tag, attrs: {} }]
    });
    const logout = async (msg) => {
        const jid = authState.creds.me?.id;
        if (jid) {
            await sendNode({
                tag: 'iq',
                attrs: {
                    to: index_js_6.S_WHATSAPP_NET,
                    type: 'set',
                    id: generateMessageTag(),
                    xmlns: 'md'
                },
                content: [
                    {
                        tag: 'remove-companion-device',
                        attrs: {
                            jid,
                            reason: 'user_initiated'
                        }
                    }
                ]
            });
        }
        void end(new boom_1.Boom(msg || 'Intentional Logout', { statusCode: index_js_4.DisconnectReason.loggedOut }));
    };
    let pendingPairing;
    const clearPendingPairing = () => {
        if (pendingPairing?.timer) {
            clearTimeout(pendingPairing.timer);
        }
        pendingPairing = undefined;
    };
    const cancelPairingCode = () => {
        const wasPending = Boolean(pendingPairing);
        clearPendingPairing();
        return wasPending;
    };
    socketEndHandlers.push(clearPendingPairing);
    const requestPairingCode = async (phoneNumber, customPairingCode) => {
        if (pendingPairing) {
            const secondsLeft = Math.max(0, Math.ceil((pendingPairing.expiresAt - Date.now()) / 1000));
            throw new boom_1.Boom('a pairing code is already pending; finish it, wait for it to expire, or call cancelPairingCode()', {
                statusCode: 409,
                data: { phoneNumber: pendingPairing.phoneNumber, secondsLeft }
            });
        }
        const normalizedNumber = String(phoneNumber ?? '').replace(/\D/g, '');
        if (normalizedNumber.startsWith('0') || normalizedNumber.length < 6 || normalizedNumber.length > 15) {
            throw new boom_1.Boom('phoneNumber must be in international format: country code followed by the national number, digits only', {
                statusCode: 400,
                data: { phoneNumber }
            });
        }
        const pairingCode = customPairingCode ?? (0, index_js_5.bytesToCrockford)((0, crypto_1.randomBytes)(5));
        if (customPairingCode && customPairingCode?.length !== 8) {
            throw new Error('Custom pairing code must be exactly 8 chars');
        }
        const guardMs = pairingCodeTimeoutMs + index_js_2.PAIRING_RESPONSE_GRACE_MS;
        const timer = setTimeout(() => {
            logger.info({ phoneNumber: normalizedNumber }, 'pairing code expired without being used');
            pendingPairing = undefined;
        }, guardMs);
        timer.unref?.();
        pendingPairing = { phoneNumber: normalizedNumber, expiresAt: Date.now() + pairingCodeTimeoutMs, timer };
        authState.creds.pairingCode = pairingCode;
        authState.creds.me = {
            id: (0, index_js_6.jidEncode)(normalizedNumber, 's.whatsapp.net'),
            name: '~'
        };
        ev.emit('creds.update', authState.creds);
        let response;
        try {
            response = await query({
                tag: 'iq',
                attrs: {
                    to: index_js_6.S_WHATSAPP_NET,
                    type: 'set',
                    id: generateMessageTag(),
                    xmlns: 'md'
                },
                content: [
                    {
                        tag: 'link_code_companion_reg',
                        attrs: {
                            jid: authState.creds.me.id,
                            stage: 'companion_hello',
                            should_show_push_notification: 'true'
                        },
                        content: [
                            {
                                tag: 'link_code_pairing_wrapped_companion_ephemeral_pub',
                                attrs: {},
                                content: await generatePairingKey()
                            },
                            {
                                tag: 'companion_server_auth_key_pub',
                                attrs: {},
                                content: authState.creds.noiseKey.public
                            },
                            {
                                tag: 'companion_platform_id',
                                attrs: {},
                                content: (0, index_js_5.getCompanionPlatformId)(browser)
                            },
                            {
                                tag: 'companion_platform_display',
                                attrs: {},
                                content: `${browser[1]} (${browser[0]})`
                            },
                            {
                                tag: 'link_code_pairing_nonce',
                                attrs: {},
                                content: new Uint8Array(1)
                            }
                        ]
                    }
                ]
            });
        }
        catch (error) {
            clearPendingPairing();
            throw error;
        }
        if (!response) {
            clearPendingPairing();
            throw new boom_1.Boom('the server never answered the pairing request', {
                statusCode: index_js_4.DisconnectReason.timedOut,
                data: { phoneNumber: normalizedNumber }
            });
        }
        const registration = (0, index_js_6.getBinaryNodeChild)(response, 'link_code_companion_reg');
        const pairingRef = registration && (0, index_js_6.getBinaryNodeChild)(registration, 'link_code_pairing_ref');
        if (!pairingRef?.content) {
            clearPendingPairing();
            throw new boom_1.Boom('the server accepted the pairing request without registering it', {
                statusCode: 500,
                data: { response: (0, index_js_6.binaryNodeToString)(response) }
            });
        }
        logger.info({
            phoneNumber: normalizedNumber,
            refLength: pairingRef.content.length,
            stage: registration.attrs?.stage
        }, 'pairing code registered with the server');
        return authState.creds.pairingCode;
    };
    async function generatePairingKey() {
        const salt = (0, crypto_1.randomBytes)(32);
        const randomIv = (0, crypto_1.randomBytes)(16);
        const key = await (0, index_js_5.derivePairingCodeKey)(authState.creds.pairingCode, salt);
        const ciphered = (0, index_js_5.aesEncryptCTR)(authState.creds.pairingEphemeralKeyPair.public, key, randomIv);
        return Buffer.concat([salt, randomIv, ciphered]);
    }
    const sendWAMBuffer = (wamBuffer) => {
        return query({
            tag: 'iq',
            attrs: {
                to: index_js_6.S_WHATSAPP_NET,
                id: generateMessageTag(),
                xmlns: 'w:stats'
            },
            content: [
                {
                    tag: 'add',
                    attrs: { t: Math.round(Date.now() / 1000) + '' },
                    content: wamBuffer
                }
            ]
        });
    };
    ws.on('message', onMessageReceived);
    ws.on('open', async () => {
        try {
            await validateConnection();
        }
        catch (err) {
            logger.error({ err }, 'error in validating connection');
            void end(err);
        }
    });
    ws.on('error', mapWebSocketError(end));
    ws.on('close', () => void end(new boom_1.Boom('Connection Terminated', { statusCode: index_js_4.DisconnectReason.connectionClosed })));
    ws.on('CB:xmlstreamend', () => void end(new boom_1.Boom('Connection Terminated by Server', { statusCode: index_js_4.DisconnectReason.connectionClosed })));
    ws.on('CB:iq,type:set,pair-device', async (stanza) => {
        const iq = {
            tag: 'iq',
            attrs: {
                to: index_js_6.S_WHATSAPP_NET,
                type: 'result',
                id: stanza.attrs.id
            }
        };
        await sendNode(iq);
        const pairDeviceNode = (0, index_js_6.getBinaryNodeChild)(stanza, 'pair-device');
        const refNodes = (0, index_js_6.getBinaryNodeChildren)(pairDeviceNode, 'ref');
        const noiseKeyB64 = Buffer.from(creds.noiseKey.public).toString('base64');
        const identityKeyB64 = Buffer.from(creds.signedIdentityKey.public).toString('base64');
        const advB64 = creds.advSecretKey;
        let qrMs = qrTimeout || 60000;
        const genPairQR = () => {
            if (!ws.isOpen) {
                return;
            }
            const refNode = refNodes.shift();
            if (!refNode) {
                void end(new boom_1.Boom('QR refs attempts ended', { statusCode: index_js_4.DisconnectReason.timedOut }));
                return;
            }
            const ref = refNode.content.toString('utf-8');
            const qr = (0, index_js_5.buildPairingQRData)(ref, noiseKeyB64, identityKeyB64, advB64, browser);
            ev.emit('connection.update', { qr });
            qrTimer = setTimeout(genPairQR, qrMs);
            qrMs = qrTimeout || 20000;
        };
        genPairQR();
    });
    ws.on('CB:iq,,pair-success', async (stanza) => {
        logger.debug('pair success recv');
        try {
            updateServerTimeOffset(stanza);
            clearPendingPairing();
            const { reply, creds: updatedCreds } = (0, index_js_5.configureSuccessfulPairing)(stanza, creds);
            logger.info({ me: updatedCreds.me, platform: updatedCreds.platform }, 'pairing configured successfully, expect to restart the connection...');
            ev.emit('creds.update', updatedCreds);
            ev.emit('connection.update', { isNewLogin: true, qr: undefined });
            await sendNode(reply);
            void sendUnifiedSession();
        }
        catch (error) {
            logger.info({ trace: error.stack }, 'error in pairing');
            void end(error);
        }
    });
    ws.on('CB:success', async (node) => {
        try {
            updateServerTimeOffset(node);
            await uploadPreKeysToServerIfRequired();
            await sendPassiveIq('active');
            try {
                await digestKeyBundle();
            }
            catch (e) {
                logger.warn({ e }, 'failed to run digest after login');
            }
        }
        catch (err) {
            logger.warn({ err }, 'failed to send initial passive iq');
        }
        logger.info('opened connection to WA');
        clearTimeout(qrTimer);
        ev.emit('creds.update', { me: { ...authState.creds.me, lid: node.attrs.lid } });
        ev.emit('connection.update', { connection: 'open' });
        void sendUnifiedSession();
        if (node.attrs.lid && authState.creds.me?.id) {
            const myLID = node.attrs.lid;
            process.nextTick(async () => {
                try {
                    const myPN = authState.creds.me.id;
                    await signalRepository.lidMapping.storeLIDPNMappings([{ lid: myLID, pn: myPN }]);
                    const { user, device } = (0, index_js_6.jidDecode)(myPN);
                    await authState.keys.set({
                        'device-list': {
                            [user]: [device?.toString() || '0']
                        }
                    });
                    await signalRepository.migrateSession(myPN, myLID);
                    logger.info({ myPN, myLID }, 'Own LID session created successfully');
                }
                catch (error) {
                    logger.error({ error, lid: myLID }, 'Failed to create own LID session');
                }
            });
        }
    });
    ws.on('CB:stream:error', (node) => {
        const [reasonNode] = (0, index_js_6.getAllBinaryNodeChildren)(node);
        logger.error({ reasonNode, fullErrorNode: node }, 'stream errored out');
        const { reason, statusCode } = (0, index_js_5.getErrorCodeFromStreamError)(node);
        void end(new boom_1.Boom(`Stream Errored (${reason})`, { statusCode, data: reasonNode || node }));
    });
    ws.on('CB:failure', (node) => {
        const reason = +(node.attrs.reason || 500);
        void end(new boom_1.Boom('Connection Failure', { statusCode: reason, data: node.attrs }));
    });
    ws.on('CB:ib,,downgrade_webclient', () => {
        void end(new boom_1.Boom('Multi-device beta not joined', { statusCode: index_js_4.DisconnectReason.multideviceMismatch }));
    });
    ws.on('CB:ib,,offline_preview', async (node) => {
        logger.info('offline preview received', JSON.stringify(node));
        await sendNode({
            tag: 'ib',
            attrs: {},
            content: [{ tag: 'offline_batch', attrs: { count: '100' } }]
        });
    });
    ws.on('CB:ib,,edge_routing', (node) => {
        const edgeRoutingNode = (0, index_js_6.getBinaryNodeChild)(node, 'edge_routing');
        const routingInfo = (0, index_js_6.getBinaryNodeChild)(edgeRoutingNode, 'routing_info');
        if (routingInfo?.content) {
            authState.creds.routingInfo = Buffer.from(routingInfo?.content);
            ev.emit('creds.update', authState.creds);
        }
    });
    let didStartBuffer = false;
    process.nextTick(() => {
        if (creds.me?.id) {
            ev.buffer();
            didStartBuffer = true;
        }
        ev.emit('connection.update', { connection: 'connecting', receivedPendingNotifications: false, qr: undefined });
    });
    ws.on('CB:ib,,offline', (node) => {
        const child = (0, index_js_6.getBinaryNodeChild)(node, 'offline');
        const offlineNotifs = +(child?.attrs.count || 0);
        logger.info(`handled ${offlineNotifs} offline messages/notifications`);
        if (didStartBuffer) {
            ev.flush();
            logger.trace('flushed events for initial buffer');
        }
        ev.emit('connection.update', { receivedPendingNotifications: true });
    });
    ev.on('creds.update', update => {
        const name = update.me?.name;
        if (creds.me?.name !== name) {
            logger.debug({ name }, 'updated pushName');
            sendNode({
                tag: 'presence',
                attrs: { name: name }
            }).catch(err => {
                logger.warn({ trace: err.stack }, 'error in sending presence update on name change');
            });
        }
        Object.assign(creds, update);
    });
    const updateServerTimeOffset = ({ attrs }) => {
        const tValue = attrs?.t;
        if (!tValue) {
            return;
        }
        const parsed = Number(tValue);
        if (Number.isNaN(parsed) || parsed <= 0) {
            return;
        }
        const localMs = Date.now();
        serverTimeOffsetMs = parsed * 1000 - localMs;
        logger.debug({ offset: serverTimeOffsetMs }, 'calculated server time offset');
    };
    const getUnifiedSessionId = () => {
        const offsetMs = 3 * index_js_2.TimeMs.Day;
        const now = Date.now() + serverTimeOffsetMs;
        const id = (now + offsetMs) % index_js_2.TimeMs.Week;
        return id.toString();
    };
    const sendUnifiedSession = async () => {
        if (!ws.isOpen) {
            return;
        }
        const node = {
            tag: 'ib',
            attrs: {},
            content: [
                {
                    tag: 'unified_session',
                    attrs: {
                        id: getUnifiedSessionId()
                    }
                }
            ]
        };
        try {
            await sendNode(node);
        }
        catch (error) {
            logger.debug({ error }, 'failed to send unified_session telemetry');
        }
    };
    const registerSocketEndHandler = (handler) => {
        socketEndHandlers.push(handler);
    };
    const fetchAccountReachoutTimelock = async () => {
        const queryResult = await (0, mex_js_1.executeWMexQuery)({}, index_js_3.QueryIds.REACHOUT_TIMELOCK, index_js_4.XWAPaths.xwa2_fetch_account_reachout_timelock, query, generateMessageTag);
        const result = {
            isActive: !!queryResult?.is_active,
            timeEnforcementEnds: queryResult?.time_enforcement_ends && queryResult?.time_enforcement_ends !== '0'
                ? new Date(parseInt(queryResult.time_enforcement_ends, 10) * 1000)
                : undefined,
            enforcementType: queryResult?.enforcement_type ?? index_js_3.ReachoutTimelockEnforcementType.DEFAULT
        };
        ev.emit('connection.update', { reachoutTimeLock: result });
        return result;
    };
    const fetchNewChatMessageCap = async () => {
        const response = await (0, mex_js_1.executeWMexQuery)({ input: { type: 'INDIVIDUAL_NEW_CHAT_THREAD' } }, index_js_3.QueryIds.MESSAGE_CAPPING_INFO, index_js_4.XWAPaths.xwa2_message_capping_info, query, generateMessageTag);
        const toNumber = (value) => {
            const parsed = Number.parseInt(String(value ?? ''), 10);
            return Number.isFinite(parsed) ? parsed : undefined;
        };
        const totalQuota = toNumber(response?.total_quota);
        const usedQuota = toNumber(response?.used_quota);
        const status = response?.capping_status ?? index_js_3.NewChatMessageCappingStatusType.NONE;
        const unlimited = totalQuota === undefined || totalQuota < 0;
        return {
            status,
            capped: status === index_js_3.NewChatMessageCappingStatusType.CAPPED,
            warned: status === index_js_3.NewChatMessageCappingStatusType.FIRST_WARNING || status === index_js_3.NewChatMessageCappingStatusType.SECOND_WARNING,
            unlimited,
            totalQuota,
            usedQuota,
            remaining: unlimited ? null : Math.max(totalQuota - (usedQuota ?? 0), 0),
            cycleStart: toNumber(response?.cycle_start_timestamp),
            cycleEnd: toNumber(response?.cycle_end_timestamp),
            serverTime: toNumber(response?.server_sent_timestamp),
            oteStatus: response?.ote_status,
            mvStatus: response?.mv_status,
            subscriptionStatus: response?.subscription_status,
            response
        };
    };
    return {
        type: 'md',
        ws,
        ev,
        authState: { creds, keys },
        signalRepository,
        get user() {
            return authState.creds.me;
        },
        generateMessageTag,
        query,
        waitForMessage,
        waitForSocketOpen,
        sendRawMessage,
        sendNode,
        logout,
        end,
        registerSocketEndHandler,
        onUnexpectedError,
        uploadPreKeys,
        uploadPreKeysToServerIfRequired,
        digestKeyBundle,
        rotateSignedPreKey,
        requestPairingCode,
        cancelPairingCode,
        updateServerTimeOffset,
        sendUnifiedSession,
        wamBuffer: publicWAMBuffer,
        waitForConnectionUpdate: (0, index_js_5.bindWaitForConnectionUpdate)(ev),
        sendWAMBuffer,
        executeUSyncQuery,
        onWhatsApp,
        onWhatsAppUsername,
        getUsernames,
        fetchAccountReachoutTimelock,
        fetchNewChatMessageCap
    };
};
exports.makeSocket = makeSocket;
function mapWebSocketError(handler) {
    return (error) => {
        handler(new boom_1.Boom(`WebSocket Error (${error?.message})`, { statusCode: (0, index_js_5.getCodeFromWSError)(error), data: error }));
    };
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
var socket_exports = {};
__export(socket_exports, {
  makeSocket: () => makeSocket
});
module.exports = __toCommonJS(socket_exports);
var import_boom = require("@hapi/boom");
var import_crypto = require("crypto");
var import_url = require("url");
var import_util = require("util");
var import_WAProto = require("../../WAProto/index.js");
var import_Defaults = require("../Defaults/index.js");
var import_Types = require("../Types/index.js");
var import_Types2 = require("../Types/index.js");
var import_Utils = require("../Utils/index.js");
var import_WABinary = require("../WABinary/index.js");
var import_BinaryInfo = require("../WAM/BinaryInfo.js");
var import_WAUSync = require("../WAUSync/index.js");
var import_Client = require("./Client/index.js");
var import_mex = require("./mex.js");
const makeSocket = (config) => {
  const { waWebSocketUrl, connectTimeoutMs, logger, keepAliveIntervalMs, browser, auth: authState, printQRInTerminal, defaultQueryTimeoutMs, transactionOpts, qrTimeout, makeSignalRepository } = config;
  const publicWAMBuffer = new import_BinaryInfo.BinaryInfo();
  let serverTimeOffsetMs = 0;
  const uqTagId = (0, import_Utils.generateMdTagPrefix)();
  const generateMessageTag = () => `${uqTagId}${epoch++}`;
  if (browser[1].toLocaleLowerCase().includes("android")) {
    logger.warn("⚠️ Using the Android browser is experimental and may lead to unexpected behavior. Use at your own risk.");
  }
  const syncDisabled = import_Defaults.PROCESSABLE_HISTORY_TYPES.map((syncType) => config.shouldSyncHistoryMessage({ syncType })).filter((x) => x === false).length === import_Defaults.PROCESSABLE_HISTORY_TYPES.length;
  if (syncDisabled) {
    logger.warn("⚠️ DANGER: DISABLING ALL SYNC BY shouldSyncHistoryMsg PREVENTS BAILEYS FROM ACCESSING INITIAL LID MAPPINGS, LEADING TO INSTABILIY AND SESSION ERRORS");
  }
  const url = typeof waWebSocketUrl === "string" ? new import_url.URL(waWebSocketUrl) : waWebSocketUrl;
  if (config.mobile || url.protocol === "tcp:") {
    throw new import_boom.Boom("Mobile API is not supported anymore", { statusCode: import_Types2.DisconnectReason.loggedOut });
  }
  if (url.protocol === "wss" && authState?.creds?.routingInfo) {
    url.searchParams.append("ED", authState.creds.routingInfo.toString("base64url"));
  }
  const ephemeralKeyPair = import_Utils.Curve.generateKeyPair();
  const noise = (0, import_Utils.makeNoiseHandler)({
    keyPair: ephemeralKeyPair,
    NOISE_HEADER: import_Defaults.NOISE_WA_HEADER,
    logger,
    routingInfo: authState?.creds?.routingInfo
  });
  const ws = new import_Client.WebSocketClient(url, config);
  ws.connect();
  const sendPromise = (0, import_util.promisify)(ws.send);
  const sendRawMessage = async (data) => {
    if (!ws.isOpen) {
      throw new import_boom.Boom("Connection Closed", { statusCode: import_Types2.DisconnectReason.connectionClosed });
    }
    const bytes = noise.encodeFrame(data);
    await (0, import_Utils.promiseTimeout)(connectTimeoutMs, async (resolve, reject) => {
      try {
        await sendPromise.call(ws, bytes);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  };
  const sendNode = (frame) => {
    if (logger.level === "trace") {
      logger.trace({ xml: (0, import_WABinary.binaryNodeToString)(frame), msg: "xml send" });
    }
    const buff = (0, import_WABinary.encodeBinaryNode)(frame);
    return sendRawMessage(buff);
  };
  const waitForMessage = async (msgId, timeoutMs = defaultQueryTimeoutMs) => {
    let onRecv;
    let onErr;
    try {
      const result = await (0, import_Utils.promiseTimeout)(timeoutMs, (resolve, reject) => {
        onRecv = (data) => {
          resolve(data);
        };
        onErr = (err) => {
          reject(err || new import_boom.Boom("Connection Closed", {
            statusCode: import_Types2.DisconnectReason.connectionClosed
          }));
        };
        ws.on(`TAG:${msgId}`, onRecv);
        ws.on("close", onErr);
        ws.on("error", onErr);
        return () => reject(new import_boom.Boom("Query Cancelled"));
      });
      return result;
    } catch (error) {
      if (error instanceof import_boom.Boom && error.output?.statusCode === import_Types2.DisconnectReason.timedOut) {
        logger?.warn?.({ msgId }, "timed out waiting for message");
        return void 0;
      }
      throw error;
    } finally {
      if (onRecv)
        ws.off(`TAG:${msgId}`, onRecv);
      if (onErr) {
        ws.off("close", onErr);
        ws.off("error", onErr);
      }
    }
  };
  const query = async (node, timeoutMs) => {
    if (!node.attrs.id) {
      node.attrs.id = generateMessageTag();
    }
    const msgId = node.attrs.id;
    const result = await (0, import_Utils.promiseTimeout)(timeoutMs, async (resolve, reject) => {
      const result2 = waitForMessage(msgId, timeoutMs).catch(reject);
      sendNode(node).then(async () => resolve(await result2)).catch(reject);
    });
    if (result && "tag" in result) {
      (0, import_WABinary.assertNodeErrorFree)(result);
    }
    return result;
  };
  const digestKeyBundle = async () => {
    const res = await query({
      tag: "iq",
      attrs: { to: import_WABinary.S_WHATSAPP_NET, type: "get", xmlns: "encrypt" },
      content: [{ tag: "digest", attrs: {} }]
    });
    const digestNode = (0, import_WABinary.getBinaryNodeChild)(res, "digest");
    if (!digestNode) {
      await uploadPreKeys();
      throw new Error("encrypt/get digest returned no digest node");
    }
  };
  const rotateSignedPreKey = async () => {
    const newId = (creds.signedPreKey.keyId || 0) + 1;
    const skey = await (0, import_Utils.signedKeyPair)(creds.signedIdentityKey, newId);
    await query({
      tag: "iq",
      attrs: { to: import_WABinary.S_WHATSAPP_NET, type: "set", xmlns: "encrypt" },
      content: [
        {
          tag: "rotate",
          attrs: {},
          content: [(0, import_Utils.xmppSignedPreKey)(skey)]
        }
      ]
    });
    ev.emit("creds.update", { signedPreKey: skey });
  };
  const executeUSyncQuery = async (usyncQuery) => {
    if (usyncQuery.protocols.length === 0) {
      throw new import_boom.Boom("USyncQuery must have at least one protocol");
    }
    const validUsers = usyncQuery.users;
    const userNodes = validUsers.map((user) => {
      return {
        tag: "user",
        attrs: {
          jid: !user.phone ? user.id : void 0
        },
        content: usyncQuery.protocols.map((a) => a.getUserElement(user)).filter((a) => a !== null)
      };
    });
    const listNode = {
      tag: "list",
      attrs: {},
      content: userNodes
    };
    const queryNode = {
      tag: "query",
      attrs: {},
      content: usyncQuery.protocols.map((a) => a.getQueryElement())
    };
    const iq = {
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        type: "get",
        xmlns: "usync"
      },
      content: [
        {
          tag: "usync",
          attrs: {
            context: usyncQuery.context,
            mode: usyncQuery.mode,
            sid: generateMessageTag(),
            last: "true",
            index: "0"
          },
          content: [queryNode, listNode]
        }
      ]
    };
    const result = await query(iq);
    return usyncQuery.parseUSyncQueryResult(result);
  };
  const onWhatsApp = async (...phoneNumber) => {
    let usyncQuery = new import_WAUSync.USyncQuery();
    let contactEnabled = false;
    for (const jid of phoneNumber) {
      if ((0, import_WABinary.isLidUser)(jid)) {
        logger?.warn("LIDs are not supported with onWhatsApp");
        continue;
      } else {
        if (!contactEnabled) {
          contactEnabled = true;
          usyncQuery = usyncQuery.withContactProtocol();
        }
        const phone = `+${jid.replace("+", "").split("@")[0]?.split(":")[0]}`;
        usyncQuery.withUser(new import_WAUSync.USyncUser().withPhone(phone));
      }
    }
    if (usyncQuery.users.length === 0) {
      return [];
    }
    const results = await executeUSyncQuery(usyncQuery);
    if (results) {
      return results.list.filter((a) => !!a.contact).map(({ contact, id }) => ({ jid: id, exists: contact }));
    }
  };
  const pnFromLIDUSync = async (jids) => {
    const usyncQuery = new import_WAUSync.USyncQuery().withLIDProtocol().withContext("background");
    for (const jid of jids) {
      if ((0, import_WABinary.isLidUser)(jid)) {
        logger?.warn("LID user found in LID fetch call");
        continue;
      } else {
        usyncQuery.withUser(new import_WAUSync.USyncUser().withId(jid));
      }
    }
    if (usyncQuery.users.length === 0) {
      return [];
    }
    const results = await executeUSyncQuery(usyncQuery);
    if (results) {
      return results.list.filter((a) => !!a.lid).map(({ lid, id }) => ({ pn: id, lid }));
    }
    return [];
  };
  const ev = (0, import_Utils.makeEventBuffer)(logger);
  if (printQRInTerminal) {
    (0, import_Utils.printQRIfNecessaryListener)(ev, logger);
  }
  const { creds } = authState;
  const keys = (0, import_Utils.addTransactionCapability)(authState.keys, logger, transactionOpts);
  const signalRepository = makeSignalRepository({ creds, keys }, logger, pnFromLIDUSync);
  let lastDateRecv;
  let epoch = 1;
  let keepAliveReq;
  let qrTimer;
  let closed = false;
  const socketEndHandlers = [];
  const onUnexpectedError = (err, msg) => {
    logger.error({ err }, `unexpected error in '${msg}'`);
  };
  const awaitNextMessage = async (sendMsg) => {
    if (!ws.isOpen) {
      throw new import_boom.Boom("Connection Closed", {
        statusCode: import_Types2.DisconnectReason.connectionClosed
      });
    }
    let onOpen;
    let onClose;
    const result = (0, import_Utils.promiseTimeout)(connectTimeoutMs, (resolve, reject) => {
      onOpen = resolve;
      onClose = mapWebSocketError(reject);
      ws.on("frame", onOpen);
      ws.on("close", onClose);
      ws.on("error", onClose);
    }).finally(() => {
      ws.off("frame", onOpen);
      ws.off("close", onClose);
      ws.off("error", onClose);
    });
    if (sendMsg) {
      sendRawMessage(sendMsg).catch(onClose);
    }
    return result;
  };
  const validateConnection = async () => {
    let helloMsg = {
      clientHello: { ephemeral: ephemeralKeyPair.public }
    };
    helloMsg = import_WAProto.proto.HandshakeMessage.fromObject(helloMsg);
    logger.info({ browser, helloMsg }, "connected to WA");
    const init = import_WAProto.proto.HandshakeMessage.encode(helloMsg).finish();
    const result = await awaitNextMessage(init);
    const handshake = import_WAProto.proto.HandshakeMessage.decode(result);
    logger.trace({ handshake }, "handshake recv from WA");
    const keyEnc = noise.processHandshake(handshake, creds.noiseKey);
    let node;
    if (!creds.me) {
      node = (0, import_Utils.generateRegistrationNode)(creds, config);
      logger.info({ node }, "not logged in, attempting registration...");
    } else {
      node = (0, import_Utils.generateLoginNode)(creds.me.id, config);
      logger.info({ node }, "logging in...");
    }
    const payloadEnc = noise.encrypt(import_WAProto.proto.ClientPayload.encode(node).finish());
    await sendRawMessage(import_WAProto.proto.HandshakeMessage.encode({
      clientFinish: {
        static: keyEnc,
        payload: payloadEnc
      }
    }).finish());
    await noise.finishInit();
    startKeepAliveRequest();
  };
  const getAvailablePreKeysOnServer = async () => {
    const result = await query({
      tag: "iq",
      attrs: {
        id: generateMessageTag(),
        xmlns: "encrypt",
        type: "get",
        to: import_WABinary.S_WHATSAPP_NET
      },
      content: [{ tag: "count", attrs: {} }]
    });
    const countChild = (0, import_WABinary.getBinaryNodeChild)(result, "count");
    return +countChild.attrs.value;
  };
  let uploadPreKeysPromise = null;
  const uploadPreKeys = async (count = import_Defaults.MIN_PREKEY_COUNT) => {
    if (uploadPreKeysPromise) {
      logger.debug("Pre-key upload already in progress, waiting for completion");
      await uploadPreKeysPromise;
      return;
    }
    const uploadLogic = async (retryCount) => {
      logger.info({ count, retryCount }, "uploading pre-keys");
      const node = await keys.transaction(async () => {
        logger.debug({ requestedCount: count }, "generating pre-keys with requested count");
        const { update, node: node2 } = await (0, import_Utils.getNextPreKeysNode)({ creds, keys }, count);
        ev.emit("creds.update", update);
        return node2;
      }, creds?.me?.id || "upload-pre-keys");
      try {
        await query(node);
        logger.info({ count }, "uploaded pre-keys successfully");
      } catch (uploadError) {
        logger.error({ uploadError: uploadError.toString(), count }, "Failed to upload pre-keys to server");
        if (retryCount < 3) {
          const backoffDelay = Math.min(1e3 * Math.pow(2, retryCount), 1e4);
          logger.info(`Retrying pre-key upload in ${backoffDelay}ms`);
          await new Promise((resolve) => setTimeout(resolve, backoffDelay));
          return uploadLogic(retryCount + 1);
        }
        throw uploadError;
      }
    };
    uploadPreKeysPromise = Promise.race([
      uploadLogic(0),
      new Promise((_, reject) => setTimeout(() => reject(new import_boom.Boom("Pre-key upload timeout", { statusCode: 408 })), import_Defaults.UPLOAD_TIMEOUT))
    ]);
    try {
      await uploadPreKeysPromise;
    } finally {
      uploadPreKeysPromise = null;
    }
  };
  const verifyCurrentPreKeyExists = async () => {
    const currentPreKeyId = creds.nextPreKeyId - 1;
    if (currentPreKeyId <= 0) {
      return { exists: false, currentPreKeyId: 0 };
    }
    const preKeys = await keys.get("pre-key", [currentPreKeyId.toString()]);
    const exists = !!preKeys[currentPreKeyId.toString()];
    return { exists, currentPreKeyId };
  };
  const uploadPreKeysToServerIfRequired = async () => {
    try {
      let count = 0;
      const preKeyCount = await getAvailablePreKeysOnServer();
      if (preKeyCount === 0)
        count = import_Defaults.INITIAL_PREKEY_COUNT;
      else
        count = import_Defaults.MIN_PREKEY_COUNT;
      const { exists: currentPreKeyExists, currentPreKeyId } = await verifyCurrentPreKeyExists();
      logger.info(`${preKeyCount} pre-keys found on server`);
      logger.info(`Current prekey ID: ${currentPreKeyId}, exists in storage: ${currentPreKeyExists}`);
      const lowServerCount = preKeyCount <= count;
      const missingCurrentPreKey = !currentPreKeyExists && currentPreKeyId > 0;
      const shouldUpload = lowServerCount || missingCurrentPreKey;
      if (shouldUpload) {
        const reasons = [];
        if (lowServerCount)
          reasons.push(`server count low (${preKeyCount})`);
        if (missingCurrentPreKey)
          reasons.push(`current prekey ${currentPreKeyId} missing from storage`);
        logger.info(`Uploading PreKeys due to: ${reasons.join(", ")}`);
        await uploadPreKeys(count);
      } else {
        logger.info(`PreKey validation passed - Server: ${preKeyCount}, Current prekey ${currentPreKeyId} exists`);
      }
    } catch (error) {
      logger.error({ error }, "Failed to check/upload pre-keys during initialization");
    }
  };
  const onMessageReceived = async (data) => {
    await noise.decodeFrame(data, (frame) => {
      lastDateRecv = /* @__PURE__ */ new Date();
      let anyTriggered = false;
      anyTriggered = ws.emit("frame", frame);
      if (!(frame instanceof Uint8Array)) {
        const msgId = frame.attrs.id;
        if (logger.level === "trace") {
          logger.trace({ xml: (0, import_WABinary.binaryNodeToString)(frame), msg: "recv xml" });
        }
        anyTriggered = ws.emit(`${import_Defaults.DEF_TAG_PREFIX}${msgId}`, frame) || anyTriggered;
        const l0 = frame.tag;
        const l1 = frame.attrs || {};
        const l2 = Array.isArray(frame.content) ? frame.content[0]?.tag : "";
        for (const key of Object.keys(l1)) {
          anyTriggered = ws.emit(`${import_Defaults.DEF_CALLBACK_PREFIX}${l0},${key}:${l1[key]},${l2}`, frame) || anyTriggered;
          anyTriggered = ws.emit(`${import_Defaults.DEF_CALLBACK_PREFIX}${l0},${key}:${l1[key]}`, frame) || anyTriggered;
          anyTriggered = ws.emit(`${import_Defaults.DEF_CALLBACK_PREFIX}${l0},${key}`, frame) || anyTriggered;
        }
        anyTriggered = ws.emit(`${import_Defaults.DEF_CALLBACK_PREFIX}${l0},,${l2}`, frame) || anyTriggered;
        anyTriggered = ws.emit(`${import_Defaults.DEF_CALLBACK_PREFIX}${l0}`, frame) || anyTriggered;
        if (!anyTriggered && logger.level === "debug") {
          logger.debug({ unhandled: true, msgId, fromMe: false, frame }, "communication recv");
        }
      }
    });
  };
  const end = async (error) => {
    if (closed) {
      logger.trace({ trace: error?.stack }, "connection already closed");
      return;
    }
    closed = true;
    logger.info({ trace: error?.stack }, error ? "connection errored" : "connection closed");
    clearInterval(keepAliveReq);
    clearTimeout(qrTimer);
    ws.removeAllListeners("close");
    ws.removeAllListeners("open");
    ws.removeAllListeners("message");
    signalRepository.close?.();
    if (!ws.isClosed && !ws.isClosing) {
      try {
        await ws.close();
      } catch {
      }
    }
    for (const handler of socketEndHandlers) {
      try {
        await handler(error);
      } catch (err) {
        logger.error({ err }, "error in socket end handler");
      }
    }
    ev.emit("connection.update", {
      connection: "close",
      lastDisconnect: {
        error,
        date: /* @__PURE__ */ new Date()
      }
    });
    ev.removeAllListeners("connection.update");
    ev.destroy();
  };
  const waitForSocketOpen = async () => {
    if (ws.isOpen) {
      return;
    }
    if (ws.isClosed || ws.isClosing) {
      throw new import_boom.Boom("Connection Closed", { statusCode: import_Types2.DisconnectReason.connectionClosed });
    }
    let onOpen;
    let onClose;
    await new Promise((resolve, reject) => {
      onOpen = () => resolve(void 0);
      onClose = mapWebSocketError(reject);
      ws.on("open", onOpen);
      ws.on("close", onClose);
      ws.on("error", onClose);
    }).finally(() => {
      ws.off("open", onOpen);
      ws.off("close", onClose);
      ws.off("error", onClose);
    });
  };
  const startKeepAliveRequest = () => keepAliveReq = setInterval(() => {
    if (!lastDateRecv) {
      lastDateRecv = /* @__PURE__ */ new Date();
    }
    const diff = Date.now() - lastDateRecv.getTime();
    if (diff > keepAliveIntervalMs + 5e3) {
      void end(new import_boom.Boom("Connection was lost", { statusCode: import_Types2.DisconnectReason.connectionLost }));
    } else if (ws.isOpen) {
      query({
        tag: "iq",
        attrs: {
          id: generateMessageTag(),
          to: import_WABinary.S_WHATSAPP_NET,
          type: "get",
          xmlns: "w:p"
        },
        content: [{ tag: "ping", attrs: {} }]
      }).catch((err) => {
        logger.error({ trace: err.stack }, "error in sending keep alive");
      });
    } else {
      logger.warn("keep alive called when WS not open");
    }
  }, keepAliveIntervalMs);
  const sendPassiveIq = (tag) => query({
    tag: "iq",
    attrs: {
      to: import_WABinary.S_WHATSAPP_NET,
      xmlns: "passive",
      type: "set"
    },
    content: [{ tag, attrs: {} }]
  });
  const logout = async (msg) => {
    const jid = authState.creds.me?.id;
    if (jid) {
      await sendNode({
        tag: "iq",
        attrs: {
          to: import_WABinary.S_WHATSAPP_NET,
          type: "set",
          id: generateMessageTag(),
          xmlns: "md"
        },
        content: [
          {
            tag: "remove-companion-device",
            attrs: {
              jid,
              reason: "user_initiated"
            }
          }
        ]
      });
    }
    void end(new import_boom.Boom(msg || "Intentional Logout", { statusCode: import_Types2.DisconnectReason.loggedOut }));
  };
  const requestPairingCode = async (phoneNumber, customPairingCode) => {
    const pairingCode = customPairingCode ?? (0, import_Utils.bytesToCrockford)((0, import_crypto.randomBytes)(5));
    if (customPairingCode && customPairingCode?.length !== 8) {
      throw new Error("Custom pairing code must be exactly 8 chars");
    }
    authState.creds.pairingCode = pairingCode;
    authState.creds.me = {
      id: (0, import_WABinary.jidEncode)(phoneNumber, "s.whatsapp.net"),
      name: "~"
    };
    ev.emit("creds.update", authState.creds);
    await sendNode({
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        type: "set",
        id: generateMessageTag(),
        xmlns: "md"
      },
      content: [
        {
          tag: "link_code_companion_reg",
          attrs: {
            jid: authState.creds.me.id,
            stage: "companion_hello",
            should_show_push_notification: "true"
          },
          content: [
            {
              tag: "link_code_pairing_wrapped_companion_ephemeral_pub",
              attrs: {},
              content: await generatePairingKey()
            },
            {
              tag: "companion_server_auth_key_pub",
              attrs: {},
              content: authState.creds.noiseKey.public
            },
            {
              tag: "companion_platform_id",
              attrs: {},
              content: (0, import_Utils.getCompanionPlatformId)(browser)
            },
            {
              tag: "companion_platform_display",
              attrs: {},
              content: `${browser[1]} (${browser[0]})`
            },
            {
              tag: "link_code_pairing_nonce",
              attrs: {},
              content: "0"
            }
          ]
        }
      ]
    });
    return authState.creds.pairingCode;
  };
  async function generatePairingKey() {
    const salt = (0, import_crypto.randomBytes)(32);
    const randomIv = (0, import_crypto.randomBytes)(16);
    const key = await (0, import_Utils.derivePairingCodeKey)(authState.creds.pairingCode, salt);
    const ciphered = (0, import_Utils.aesEncryptCTR)(authState.creds.pairingEphemeralKeyPair.public, key, randomIv);
    return Buffer.concat([salt, randomIv, ciphered]);
  }
  const sendWAMBuffer = (wamBuffer) => {
    return query({
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        id: generateMessageTag(),
        xmlns: "w:stats"
      },
      content: [
        {
          tag: "add",
          attrs: { t: Math.round(Date.now() / 1e3) + "" },
          content: wamBuffer
        }
      ]
    });
  };
  ws.on("message", onMessageReceived);
  ws.on("open", async () => {
    try {
      await validateConnection();
    } catch (err) {
      logger.error({ err }, "error in validating connection");
      void end(err);
    }
  });
  ws.on("error", mapWebSocketError(end));
  ws.on("close", () => void end(new import_boom.Boom("Connection Terminated", { statusCode: import_Types2.DisconnectReason.connectionClosed })));
  ws.on("CB:xmlstreamend", () => void end(new import_boom.Boom("Connection Terminated by Server", { statusCode: import_Types2.DisconnectReason.connectionClosed })));
  ws.on("CB:iq,type:set,pair-device", async (stanza) => {
    const iq = {
      tag: "iq",
      attrs: {
        to: import_WABinary.S_WHATSAPP_NET,
        type: "result",
        id: stanza.attrs.id
      }
    };
    await sendNode(iq);
    const pairDeviceNode = (0, import_WABinary.getBinaryNodeChild)(stanza, "pair-device");
    const refNodes = (0, import_WABinary.getBinaryNodeChildren)(pairDeviceNode, "ref");
    const noiseKeyB64 = Buffer.from(creds.noiseKey.public).toString("base64");
    const identityKeyB64 = Buffer.from(creds.signedIdentityKey.public).toString("base64");
    const advB64 = creds.advSecretKey;
    let qrMs = qrTimeout || 6e4;
    const genPairQR = () => {
      if (!ws.isOpen) {
        return;
      }
      const refNode = refNodes.shift();
      if (!refNode) {
        void end(new import_boom.Boom("QR refs attempts ended", { statusCode: import_Types2.DisconnectReason.timedOut }));
        return;
      }
      const ref = refNode.content.toString("utf-8");
      const qr = (0, import_Utils.buildPairingQRData)(ref, noiseKeyB64, identityKeyB64, advB64, browser);
      ev.emit("connection.update", { qr });
      qrTimer = setTimeout(genPairQR, qrMs);
      qrMs = qrTimeout || 2e4;
    };
    genPairQR();
  });
  ws.on("CB:iq,,pair-success", async (stanza) => {
    logger.debug("pair success recv");
    try {
      updateServerTimeOffset(stanza);
      const { reply, creds: updatedCreds } = (0, import_Utils.configureSuccessfulPairing)(stanza, creds);
      logger.info({ me: updatedCreds.me, platform: updatedCreds.platform }, "pairing configured successfully, expect to restart the connection...");
      ev.emit("creds.update", updatedCreds);
      ev.emit("connection.update", { isNewLogin: true, qr: void 0 });
      await sendNode(reply);
      void sendUnifiedSession();
    } catch (error) {
      logger.info({ trace: error.stack }, "error in pairing");
      void end(error);
    }
  });
  ws.on("CB:success", async (node) => {
    try {
      updateServerTimeOffset(node);
      await uploadPreKeysToServerIfRequired();
      await sendPassiveIq("active");
      try {
        await digestKeyBundle();
      } catch (e) {
        logger.warn({ e }, "failed to run digest after login");
      }
    } catch (err) {
      logger.warn({ err }, "failed to send initial passive iq");
    }
    logger.info("opened connection to WA");
    clearTimeout(qrTimer);
    ev.emit("creds.update", { me: { ...authState.creds.me, lid: node.attrs.lid } });
    ev.emit("connection.update", { connection: "open" });
    void sendUnifiedSession();
    if (node.attrs.lid && authState.creds.me?.id) {
      const myLID = node.attrs.lid;
      process.nextTick(async () => {
        try {
          const myPN = authState.creds.me.id;
          await signalRepository.lidMapping.storeLIDPNMappings([{ lid: myLID, pn: myPN }]);
          const { user, device } = (0, import_WABinary.jidDecode)(myPN);
          await authState.keys.set({
            "device-list": {
              [user]: [device?.toString() || "0"]
            }
          });
          await signalRepository.migrateSession(myPN, myLID);
          logger.info({ myPN, myLID }, "Own LID session created successfully");
        } catch (error) {
          logger.error({ error, lid: myLID }, "Failed to create own LID session");
        }
      });
    }
  });
  ws.on("CB:stream:error", (node) => {
    const [reasonNode] = (0, import_WABinary.getAllBinaryNodeChildren)(node);
    logger.error({ reasonNode, fullErrorNode: node }, "stream errored out");
    const { reason, statusCode } = (0, import_Utils.getErrorCodeFromStreamError)(node);
    void end(new import_boom.Boom(`Stream Errored (${reason})`, { statusCode, data: reasonNode || node }));
  });
  ws.on("CB:failure", (node) => {
    const reason = +(node.attrs.reason || 500);
    void end(new import_boom.Boom("Connection Failure", { statusCode: reason, data: node.attrs }));
  });
  ws.on("CB:ib,,downgrade_webclient", () => {
    void end(new import_boom.Boom("Multi-device beta not joined", { statusCode: import_Types2.DisconnectReason.multideviceMismatch }));
  });
  ws.on("CB:ib,,offline_preview", async (node) => {
    logger.info("offline preview received", JSON.stringify(node));
    await sendNode({
      tag: "ib",
      attrs: {},
      content: [{ tag: "offline_batch", attrs: { count: "100" } }]
    });
  });
  ws.on("CB:ib,,edge_routing", (node) => {
    const edgeRoutingNode = (0, import_WABinary.getBinaryNodeChild)(node, "edge_routing");
    const routingInfo = (0, import_WABinary.getBinaryNodeChild)(edgeRoutingNode, "routing_info");
    if (routingInfo?.content) {
      authState.creds.routingInfo = Buffer.from(routingInfo?.content);
      ev.emit("creds.update", authState.creds);
    }
  });
  let didStartBuffer = false;
  process.nextTick(() => {
    if (creds.me?.id) {
      ev.buffer();
      didStartBuffer = true;
    }
    ev.emit("connection.update", { connection: "connecting", receivedPendingNotifications: false, qr: void 0 });
  });
  ws.on("CB:ib,,offline", (node) => {
    const child = (0, import_WABinary.getBinaryNodeChild)(node, "offline");
    const offlineNotifs = +(child?.attrs.count || 0);
    logger.info(`handled ${offlineNotifs} offline messages/notifications`);
    if (didStartBuffer) {
      ev.flush();
      logger.trace("flushed events for initial buffer");
    }
    ev.emit("connection.update", { receivedPendingNotifications: true });
  });
  ev.on("creds.update", (update) => {
    const name = update.me?.name;
    if (creds.me?.name !== name) {
      logger.debug({ name }, "updated pushName");
      sendNode({
        tag: "presence",
        attrs: { name }
      }).catch((err) => {
        logger.warn({ trace: err.stack }, "error in sending presence update on name change");
      });
    }
    Object.assign(creds, update);
  });
  const updateServerTimeOffset = ({ attrs }) => {
    const tValue = attrs?.t;
    if (!tValue) {
      return;
    }
    const parsed = Number(tValue);
    if (Number.isNaN(parsed) || parsed <= 0) {
      return;
    }
    const localMs = Date.now();
    serverTimeOffsetMs = parsed * 1e3 - localMs;
    logger.debug({ offset: serverTimeOffsetMs }, "calculated server time offset");
  };
  const getUnifiedSessionId = () => {
    const offsetMs = 3 * import_Defaults.TimeMs.Day;
    const now = Date.now() + serverTimeOffsetMs;
    const id = (now + offsetMs) % import_Defaults.TimeMs.Week;
    return id.toString();
  };
  const sendUnifiedSession = async () => {
    if (!ws.isOpen) {
      return;
    }
    const node = {
      tag: "ib",
      attrs: {},
      content: [
        {
          tag: "unified_session",
          attrs: {
            id: getUnifiedSessionId()
          }
        }
      ]
    };
    try {
      await sendNode(node);
    } catch (error) {
      logger.debug({ error }, "failed to send unified_session telemetry");
    }
  };
  const registerSocketEndHandler = (handler) => {
    socketEndHandlers.push(handler);
  };
  const fetchAccountReachoutTimelock = async () => {
    const queryResult = await (0, import_mex.executeWMexQuery)({}, import_Types.QueryIds.REACHOUT_TIMELOCK, import_Types2.XWAPaths.xwa2_fetch_account_reachout_timelock, query, generateMessageTag);
    const result = {
      isActive: !!queryResult?.is_active,
      timeEnforcementEnds: queryResult?.time_enforcement_ends && queryResult?.time_enforcement_ends !== "0" ? new Date(parseInt(queryResult.time_enforcement_ends, 10) * 1e3) : void 0,
      enforcementType: queryResult?.enforcement_type ?? import_Types.ReachoutTimelockEnforcementType.DEFAULT
    };
    ev.emit("connection.update", { reachoutTimeLock: result });
    return result;
  };
  const fetchNewChatMessageCap = async () => {
    return (0, import_mex.executeWMexQuery)({ input: { type: "INDIVIDUAL_NEW_CHAT_MSG" } }, import_Types.QueryIds.MESSAGE_CAPPING_INFO, import_Types2.XWAPaths.xwa2_message_capping_info, query, generateMessageTag);
  };
  return {
    type: "md",
    ws,
    ev,
    authState: { creds, keys },
    signalRepository,
    get user() {
      return authState.creds.me;
    },
    generateMessageTag,
    query,
    waitForMessage,
    waitForSocketOpen,
    sendRawMessage,
    sendNode,
    logout,
    end,
    registerSocketEndHandler,
    onUnexpectedError,
    uploadPreKeys,
    uploadPreKeysToServerIfRequired,
    digestKeyBundle,
    rotateSignedPreKey,
    requestPairingCode,
    updateServerTimeOffset,
    sendUnifiedSession,
    wamBuffer: publicWAMBuffer,
    /** Waits for the connection to WA to reach a state */
    waitForConnectionUpdate: (0, import_Utils.bindWaitForConnectionUpdate)(ev),
    sendWAMBuffer,
    executeUSyncQuery,
    onWhatsApp,
    fetchAccountReachoutTimelock,
    fetchNewChatMessageCap
  };
};
function mapWebSocketError(handler) {
  return (error) => {
    handler(new import_boom.Boom(`WebSocket Error (${error?.message})`, { statusCode: (0, import_Utils.getCodeFromWSError)(error), data: error }));
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  makeSocket
});
>>>>>>> origin/main
