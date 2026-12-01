<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processSyncAction = exports.chatModificationToAppPatch = exports.decodePatches = exports.decodeSyncdSnapshot = exports.downloadExternalPatch = exports.downloadExternalBlob = exports.extractSyncdPatches = exports.decodeSyncdPatch = exports.decodeSyncdMutations = exports.encodeSyncdPatch = exports.isAppStateSyncIrrecoverable = exports.isMissingKeyError = exports.MAX_SYNC_ATTEMPTS = exports.ensureLTHashStateVersion = exports.newLTHashState = exports.makeLtHashGenerator = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const boom_1 = require("@hapi/boom");
const index_js_1 = require("../../WAProto/index.js");
const GroupMetadata_js_1 = require("../Types/GroupMetadata.js");
const LabelAssociation_js_1 = require("../Types/LabelAssociation.js");
const index_js_2 = require("../WABinary/index.js");
const crypto_js_1 = require("./crypto.js");
const generics_js_1 = require("./generics.js");
const lt_hash_js_1 = require("./lt-hash.js");
const messages_media_js_1 = require("./messages-media.js");
const sync_action_utils_js_1 = require("./sync-action-utils.js");
const expandAppStateKeys = (keydata) => {
    const e = (0, crypto_js_1.hkdf)(keydata, 160, { info: 'WhatsApp Mutation Keys' });
    return { indexKey: e.slice(0, 32), valueEncryptionKey: e.slice(32, 64), valueMacKey: e.slice(64, 96), snapshotMacKey: e.slice(96, 128), patchMacKey: e.slice(128, 160) };
};
const mutationKeys = (keydata) => {
    const keys = expandAppStateKeys(keydata);
    return {
        indexKey: keys.indexKey,
        valueEncryptionKey: keys.valueEncryptionKey,
        valueMacKey: keys.valueMacKey,
        snapshotMacKey: keys.snapshotMacKey,
        patchMacKey: keys.patchMacKey
    };
};
const generateMac = (operation, data, keyId, key) => {
    const opByte = operation === index_js_1.proto.SyncdMutation.SyncdOperation.SET ? 0x01 : 0x02;
    const keyIdBuffer = typeof keyId === 'string' ? Buffer.from(keyId, 'base64') : keyId;
    const keyData = new Uint8Array(1 + keyIdBuffer.length);
    keyData[0] = opByte;
    keyData.set(keyIdBuffer, 1);
    const last = new Uint8Array(8);
    last[7] = keyData.length;
    const total = new Uint8Array(keyData.length + data.length + last.length);
    total.set(keyData, 0);
    total.set(data, keyData.length);
    total.set(last, keyData.length + data.length);
    const hmac = (0, crypto_js_1.hmacSign)(total, key, 'sha512');
    return hmac.subarray(0, 32);
};
const to64BitNetworkOrder = (e) => {
    const buff = Buffer.alloc(8);
    buff.writeUint32BE(e, 4);
    return buff;
};
const makeLtHashGenerator = ({ indexValueMap, hash }) => {
    indexValueMap = { ...indexValueMap };
    const addBuffs = [];
    const subBuffs = [];
    return {
        mix: ({ indexMac, valueMac, operation }) => {
            const indexMacBase64 = Buffer.from(indexMac).toString('base64');
            const prevOp = indexValueMap[indexMacBase64];
            if (operation === index_js_1.proto.SyncdMutation.SyncdOperation.REMOVE) {
                if (!prevOp) {
                    return;
                }
                delete indexValueMap[indexMacBase64];
            }
            else {
                addBuffs.push(valueMac);
                indexValueMap[indexMacBase64] = { valueMac };
            }
            if (prevOp) {
                subBuffs.push(prevOp.valueMac);
            }
        },
        finish: () => {
            const result = lt_hash_js_1.LT_HASH_ANTI_TAMPERING.subtractThenAdd(hash, subBuffs, addBuffs);
            return {
                hash: Buffer.from(result),
                indexValueMap
            };
        }
    };
};
exports.makeLtHashGenerator = makeLtHashGenerator;
const generateSnapshotMac = (lthash, version, name, key) => {
    const total = Buffer.concat([lthash, to64BitNetworkOrder(version), Buffer.from(name, 'utf-8')]);
    return (0, crypto_js_1.hmacSign)(total, key, 'sha256');
};
const generatePatchMac = (snapshotMac, valueMacs, version, type, key) => {
    const total = Buffer.concat([snapshotMac, ...valueMacs, to64BitNetworkOrder(version), Buffer.from(type, 'utf-8')]);
    return (0, crypto_js_1.hmacSign)(total, key);
};
const newLTHashState = () => ({ version: 0, hash: Buffer.alloc(128), indexValueMap: {} });
exports.newLTHashState = newLTHashState;
const ensureLTHashStateVersion = (state) => {
    if (typeof state.version !== 'number' || isNaN(state.version)) {
        state.version = 0;
    }
    return state;
};
exports.ensureLTHashStateVersion = ensureLTHashStateVersion;
exports.MAX_SYNC_ATTEMPTS = 2;
const isMissingKeyError = (error) => {
    return error?.data?.isMissingKey === true;
};
exports.isMissingKeyError = isMissingKeyError;
const isAppStateSyncIrrecoverable = (error, attempts) => {
    return attempts >= exports.MAX_SYNC_ATTEMPTS || error?.name === 'TypeError';
};
exports.isAppStateSyncIrrecoverable = isAppStateSyncIrrecoverable;
const encodeSyncdPatch = async ({ type, index, syncAction, apiVersion, operation }, myAppStateKeyId, state, getAppStateSyncKey) => {
    const key = !!myAppStateKeyId ? await getAppStateSyncKey(myAppStateKeyId) : undefined;
    if (!key) {
        throw new boom_1.Boom(`myAppStateKey ("${myAppStateKeyId}") not present`, { data: { isMissingKey: true } });
    }
    const encKeyId = Buffer.from(myAppStateKeyId, 'base64');
    state = { ...state, indexValueMap: { ...state.indexValueMap } };
    const indexBuffer = Buffer.from(JSON.stringify(index));
    const dataProto = index_js_1.proto.SyncActionData.fromObject({
        index: indexBuffer,
        value: syncAction,
        padding: new Uint8Array(0),
        version: apiVersion
    });
    const encoded = index_js_1.proto.SyncActionData.encode(dataProto).finish();
    const keyValue = mutationKeys(key.keyData);
    const encValue = (0, crypto_js_1.aesEncrypt)(encoded, keyValue.valueEncryptionKey);
    const valueMac = generateMac(operation, encValue, encKeyId, keyValue.valueMacKey);
    const indexMac = (0, crypto_js_1.hmacSign)(indexBuffer, keyValue.indexKey);
    const generator = (0, exports.makeLtHashGenerator)(state);
    generator.mix({ indexMac, valueMac, operation });
    Object.assign(state, generator.finish());
    state.version += 1;
    const snapshotMac = generateSnapshotMac(state.hash, state.version, type, keyValue.snapshotMacKey);
    const patch = {
        patchMac: generatePatchMac(snapshotMac, [valueMac], state.version, type, keyValue.patchMacKey),
        snapshotMac: snapshotMac,
        keyId: { id: encKeyId },
        mutations: [
            {
                operation: operation,
                record: {
                    index: {
                        blob: indexMac
                    },
                    value: {
                        blob: Buffer.concat([encValue, valueMac])
                    },
                    keyId: { id: encKeyId }
                }
            }
        ]
    };
    const base64Index = indexMac.toString('base64');
    state.indexValueMap[base64Index] = { valueMac };
    return { patch, state };
};
exports.encodeSyncdPatch = encodeSyncdPatch;
const decodeSyncdMutations = async (msgMutations, initialState, getAppStateSyncKey, onMutation, validateMacs) => {
    const ltGenerator = (0, exports.makeLtHashGenerator)(initialState);
    const derivedKeyCache = new Map();
    for (const msgMutation of msgMutations) {
        const operation = 'operation' in msgMutation ? msgMutation.operation : index_js_1.proto.SyncdMutation.SyncdOperation.SET;
        const record = 'record' in msgMutation && !!msgMutation.record ? msgMutation.record : msgMutation;
        let key;
        try {
            key = await getKey(record.keyId.id);
        }
        catch (err) {
            if ((0, exports.isMissingKeyError)(err))
                throw err;
            continue;
        }
        const content = record.value.blob;
        const encContent = content.subarray(0, -32);
        const ogValueMac = content.subarray(-32);
        if (validateMacs) {
            const contentHmac = generateMac(operation, encContent, record.keyId.id, key.valueMacKey);
            if (Buffer.compare(contentHmac, ogValueMac) !== 0) {
                continue;
            }
        }
        let result;
        try {
            result = (0, crypto_js_1.aesDecrypt)(encContent, key.valueEncryptionKey);
        }
        catch {
            continue;
        }
        const syncAction = index_js_1.proto.SyncActionData.decode(result);
        if (validateMacs) {
            const hmac = (0, crypto_js_1.hmacSign)(syncAction.index, key.indexKey);
            if (Buffer.compare(hmac, record.index.blob) !== 0) {
                throw new boom_1.Boom('HMAC index verification failed');
            }
        }
        const indexStr = Buffer.from(syncAction.index).toString();
        onMutation({ syncAction, index: JSON.parse(indexStr) });
        ltGenerator.mix({
            indexMac: record.index.blob,
            valueMac: ogValueMac,
            operation: operation
        });
    }
    return ltGenerator.finish();
    async function getKey(keyId) {
        const base64Key = Buffer.from(keyId).toString('base64');
        const cached = derivedKeyCache.get(base64Key);
        if (cached) {
            return cached;
        }
        const keyEnc = await getAppStateSyncKey(base64Key);
        if (!keyEnc) {
            throw new boom_1.Boom(`failed to find key "${base64Key}" to decode mutation`, {
                data: { isMissingKey: true, msgMutations }
            });
        }
        const keys = mutationKeys(keyEnc.keyData);
        derivedKeyCache.set(base64Key, keys);
        return keys;
    }
};
exports.decodeSyncdMutations = decodeSyncdMutations;
const decodeSyncdPatch = async (msg, name, initialState, getAppStateSyncKey, onMutation, validateMacs) => {
    if (validateMacs) {
        const base64Key = Buffer.from(msg.keyId.id).toString('base64');
        const mainKeyObj = await getAppStateSyncKey(base64Key);
        if (!mainKeyObj) {
            throw new boom_1.Boom(`failed to find key "${base64Key}" to decode patch`, { data: { isMissingKey: true, msg } });
        }
        const mainKey = mutationKeys(mainKeyObj.keyData);
        const mutationmacs = msg.mutations.map(mutation => mutation.record.value.blob.slice(-32));
        const patchMac = generatePatchMac(msg.snapshotMac, mutationmacs, (0, generics_js_1.toNumber)(msg.version.version), name, mainKey.patchMacKey);
        if (Buffer.compare(patchMac, msg.patchMac) !== 0) {
            throw new boom_1.Boom('Invalid patch mac');
        }
    }
    const result = await (0, exports.decodeSyncdMutations)(msg.mutations, initialState, getAppStateSyncKey, onMutation, validateMacs);
    return result;
};
exports.decodeSyncdPatch = decodeSyncdPatch;
const extractSyncdPatches = async (result, options) => {
    const syncNode = (0, index_js_2.getBinaryNodeChild)(result, 'sync');
    const collectionNodes = (0, index_js_2.getBinaryNodeChildren)(syncNode, 'collection');
    const final = {};
    await Promise.all(collectionNodes.map(async (collectionNode) => {
        const patchesNode = (0, index_js_2.getBinaryNodeChild)(collectionNode, 'patches');
        const patches = (0, index_js_2.getBinaryNodeChildren)(patchesNode || collectionNode, 'patch');
        const snapshotNode = (0, index_js_2.getBinaryNodeChild)(collectionNode, 'snapshot');
        const syncds = [];
        const name = collectionNode.attrs.name;
        const hasMorePatches = collectionNode.attrs.has_more_patches === 'true';
        let snapshot = undefined;
        if (snapshotNode && !!snapshotNode.content) {
            if (!Buffer.isBuffer(snapshotNode)) {
                snapshotNode.content = Buffer.from(Object.values(snapshotNode.content));
            }
            const blobRef = index_js_1.proto.ExternalBlobReference.decode(snapshotNode.content);
            const data = await (0, exports.downloadExternalBlob)(blobRef, options);
            snapshot = index_js_1.proto.SyncdSnapshot.decode(data);
        }
        for (let { content } of patches) {
            if (content) {
                if (!Buffer.isBuffer(content)) {
                    content = Buffer.from(Object.values(content));
                }
                const syncd = index_js_1.proto.SyncdPatch.decode(content);
                if (!syncd.version) {
                    syncd.version = { version: +collectionNode.attrs.version + 1 };
                }
                syncds.push(syncd);
            }
        }
        final[name] = { patches: syncds, hasMorePatches, snapshot };
    }));
    return final;
};
exports.extractSyncdPatches = extractSyncdPatches;
const downloadExternalBlob = async (blob, options) => {
    const stream = await (0, messages_media_js_1.downloadContentFromMessage)(blob, 'md-app-state', { options });
    const bufferArray = [];
    for await (const chunk of stream) {
        bufferArray.push(chunk);
    }
    return Buffer.concat(bufferArray);
};
exports.downloadExternalBlob = downloadExternalBlob;
const downloadExternalPatch = async (blob, options) => {
    const buffer = await (0, exports.downloadExternalBlob)(blob, options);
    const syncData = index_js_1.proto.SyncdMutations.decode(buffer);
    return syncData;
};
exports.downloadExternalPatch = downloadExternalPatch;
const decodeSyncdSnapshot = async (name, snapshot, getAppStateSyncKey, minimumVersionNumber, validateMacs = true, logger) => {
    const newState = (0, exports.newLTHashState)();
    newState.version = (0, generics_js_1.toNumber)(snapshot.version.version);
    const mutationMap = {};
    const areMutationsRequired = typeof minimumVersionNumber === 'undefined' || newState.version > minimumVersionNumber;
    const { hash, indexValueMap } = await (0, exports.decodeSyncdMutations)(snapshot.records, newState, getAppStateSyncKey, areMutationsRequired
        ? mutation => {
            const index = mutation.syncAction.index?.toString();
            mutationMap[index] = mutation;
        }
        : () => { }, validateMacs);
    newState.hash = hash;
    newState.indexValueMap = indexValueMap;
    if (validateMacs) {
        const base64Key = Buffer.from(snapshot.keyId.id).toString('base64');
        const keyEnc = await getAppStateSyncKey(base64Key);
        if (!keyEnc) {
            throw new boom_1.Boom(`failed to find key "${base64Key}" to decode mutation`, { data: { isMissingKey: true } });
        }
        const result = mutationKeys(keyEnc.keyData);
        const computedSnapshotMac = generateSnapshotMac(newState.hash, newState.version, name, result.snapshotMacKey);
        if (Buffer.compare(snapshot.mac, computedSnapshotMac) !== 0) {
            logger?.warn({ name, version: newState.version }, 'LTHash verification failed on snapshot, continuing with partial state');
        }
    }
    return {
        state: newState,
        mutationMap
    };
};
exports.decodeSyncdSnapshot = decodeSyncdSnapshot;
const decodePatches = async (name, syncds, initial, getAppStateSyncKey, options, minimumVersionNumber, logger, validateMacs = true) => {
    const newState = {
        ...initial,
        indexValueMap: { ...initial.indexValueMap }
    };
    const mutationMap = {};
    for (const syncd of syncds) {
        const { version, keyId, snapshotMac } = syncd;
        if (syncd.externalMutations) {
            logger?.trace({ name, version }, 'downloading external patch');
            const ref = await (0, exports.downloadExternalPatch)(syncd.externalMutations, options);
            logger?.debug({ name, version, mutations: ref.mutations.length }, 'downloaded external patch');
            syncd.mutations?.push(...ref.mutations);
        }
        const patchVersion = (0, generics_js_1.toNumber)(version.version);
        newState.version = patchVersion;
        const shouldMutate = typeof minimumVersionNumber === 'undefined' || patchVersion > minimumVersionNumber;
        let decodeResult;
        try {
            decodeResult = await (0, exports.decodeSyncdPatch)(syncd, name, newState, getAppStateSyncKey, shouldMutate
                ? mutation => {
                    const index = mutation.syncAction.index?.toString();
                    mutationMap[index] = mutation;
                }
                : () => { }, validateMacs);
        }
        catch (err) {
            if ((0, exports.isMissingKeyError)(err))
                throw err;
            logger?.warn({ name, version: patchVersion, error: err.message }, 'failed to decode patch, skipping');
            continue;
        }
        newState.hash = decodeResult.hash;
        newState.indexValueMap = decodeResult.indexValueMap;
        if (validateMacs) {
            const base64Key = Buffer.from(keyId.id).toString('base64');
            const keyEnc = await getAppStateSyncKey(base64Key);
            if (!keyEnc) {
                throw new boom_1.Boom(`failed to find key "${base64Key}" to decode mutation`, { data: { isMissingKey: true } });
            }
            const result = mutationKeys(keyEnc.keyData);
            const computedSnapshotMac = generateSnapshotMac(newState.hash, newState.version, name, result.snapshotMacKey);
            if (Buffer.compare(snapshotMac, computedSnapshotMac) !== 0) {
                logger?.warn({ name, version: newState.version }, 'LTHash verification failed, skipping remaining patches');
                break;
            }
        }
        syncd.mutations = [];
    }
    return { state: newState, mutationMap };
};
exports.decodePatches = decodePatches;
const chatModificationToAppPatch = (mod, jid) => {
    const OP = index_js_1.proto.SyncdMutation.SyncdOperation;
    const getMessageRange = (lastMessages) => {
        let messageRange;
        if (Array.isArray(lastMessages)) {
            const lastMsg = lastMessages[lastMessages.length - 1];
            messageRange = {
                lastMessageTimestamp: lastMsg?.messageTimestamp,
                messages: lastMessages?.length
                    ? lastMessages.map(m => {
                        if (!m.key?.id || !m.key?.remoteJid) {
                            throw new boom_1.Boom('Incomplete key', { statusCode: 400, data: m });
                        }
                        if ((0, index_js_2.isJidGroup)(m.key.remoteJid) && !m.key.fromMe && !m.key.participant) {
                            throw new boom_1.Boom('Expected not from me message to have participant', { statusCode: 400, data: m });
                        }
                        if (!m.messageTimestamp || !(0, generics_js_1.toNumber)(m.messageTimestamp)) {
                            throw new boom_1.Boom('Missing timestamp in last message list', { statusCode: 400, data: m });
                        }
                        if (m.key.participant) {
                            m.key.participant = (0, index_js_2.jidNormalizedUser)(m.key.participant);
                        }
                        return m;
                    })
                    : undefined
            };
        }
        else {
            messageRange = lastMessages;
        }
        return messageRange;
    };
    let patch;
    if ('mute' in mod) {
        patch = {
            syncAction: {
                muteAction: {
                    muted: !!mod.mute,
                    muteEndTimestamp: mod.mute || undefined
                }
            },
            index: ['mute', jid],
            type: 'regular_high',
            apiVersion: 2,
            operation: OP.SET
        };
    }
    else if ('archive' in mod) {
        patch = {
            syncAction: {
                archiveChatAction: {
                    archived: !!mod.archive,
                    messageRange: getMessageRange(mod.lastMessages)
                }
            },
            index: ['archive', jid],
            type: 'regular_low',
            apiVersion: 3,
            operation: OP.SET
        };
    }
    else if ('markRead' in mod) {
        patch = {
            syncAction: {
                markChatAsReadAction: {
                    read: mod.markRead,
                    messageRange: getMessageRange(mod.lastMessages)
                }
            },
            index: ['markChatAsRead', jid],
            type: 'regular_low',
            apiVersion: 3,
            operation: OP.SET
        };
    }
    else if ('deleteForMe' in mod) {
        const { timestamp, key, deleteMedia } = mod.deleteForMe;
        patch = {
            syncAction: {
                deleteMessageForMeAction: {
                    deleteMedia,
                    messageTimestamp: timestamp
                }
            },
            index: ['deleteMessageForMe', jid, key.id, key.fromMe ? '1' : '0', '0'],
            type: 'regular_high',
            apiVersion: 3,
            operation: OP.SET
        };
    }
    else if ('clear' in mod) {
        patch = {
            syncAction: {
                clearChatAction: {
                    messageRange: getMessageRange(mod.lastMessages)
                }
            },
            index: ['clearChat', jid, '1', '0'],
            type: 'regular_high',
            apiVersion: 6,
            operation: OP.SET
        };
    }
    else if ('pin' in mod) {
        patch = {
            syncAction: {
                pinAction: {
                    pinned: !!mod.pin
                }
            },
            index: ['pin_v1', jid],
            type: 'regular_low',
            apiVersion: 5,
            operation: OP.SET
        };
    }
    else if ('contact' in mod) {
        patch = {
            syncAction: {
                contactAction: mod.contact || {}
            },
            index: ['contact', jid],
            type: 'critical_unblock_low',
            apiVersion: 2,
            operation: mod.contact ? OP.SET : OP.REMOVE
        };
    }
    else if ('disableLinkPreviews' in mod) {
        patch = {
            syncAction: {
                privacySettingDisableLinkPreviewsAction: mod.disableLinkPreviews || {}
            },
            index: ['setting_disableLinkPreviews'],
            type: 'regular',
            apiVersion: 8,
            operation: OP.SET
        };
    }
    else if ('star' in mod) {
        const key = mod.star.messages[0];
        patch = {
            syncAction: {
                starAction: {
                    starred: !!mod.star.star
                }
            },
            index: ['star', jid, key.id, key.fromMe ? '1' : '0', '0'],
            type: 'regular_low',
            apiVersion: 2,
            operation: OP.SET
        };
    }
    else if ('delete' in mod) {
        patch = {
            syncAction: {
                deleteChatAction: {
                    messageRange: getMessageRange(mod.lastMessages)
                }
            },
            index: ['deleteChat', jid, '1'],
            type: 'regular_high',
            apiVersion: 6,
            operation: OP.SET
        };
    }
    else if ('pushNameSetting' in mod) {
        patch = {
            syncAction: {
                pushNameSetting: {
                    name: mod.pushNameSetting
                }
            },
            index: ['setting_pushName'],
            type: 'critical_block',
            apiVersion: 1,
            operation: OP.SET
        };
    }
    else if ('quickReply' in mod) {
        patch = {
            syncAction: {
                quickReplyAction: {
                    count: 0,
                    deleted: mod.quickReply.deleted || false,
                    keywords: [],
                    message: mod.quickReply.message || '',
                    shortcut: mod.quickReply.shortcut || ''
                }
            },
            index: ['quick_reply', mod.quickReply.timestamp || String(Math.floor(Date.now() / 1000))],
            type: 'regular',
            apiVersion: 2,
            operation: OP.SET
        };
    }
    else if ('addLabel' in mod) {
        patch = {
            syncAction: {
                labelEditAction: {
                    name: mod.addLabel.name,
                    color: mod.addLabel.color,
                    predefinedId: mod.addLabel.predefinedId,
                    deleted: mod.addLabel.deleted
                }
            },
            index: ['label_edit', mod.addLabel.id],
            type: 'regular',
            apiVersion: 3,
            operation: OP.SET
        };
    }
    else if ('addChatLabel' in mod) {
        patch = {
            syncAction: {
                labelAssociationAction: {
                    labeled: true
                }
            },
            index: [LabelAssociation_js_1.LabelAssociationType.Chat, mod.addChatLabel.labelId, jid],
            type: 'regular',
            apiVersion: 3,
            operation: OP.SET
        };
    }
    else if ('removeChatLabel' in mod) {
        patch = {
            syncAction: {
                labelAssociationAction: {
                    labeled: false
                }
            },
            index: [LabelAssociation_js_1.LabelAssociationType.Chat, mod.removeChatLabel.labelId, jid],
            type: 'regular',
            apiVersion: 3,
            operation: OP.SET
        };
    }
    else if ('addMessageLabel' in mod) {
        patch = {
            syncAction: {
                labelAssociationAction: {
                    labeled: true
                }
            },
            index: [LabelAssociation_js_1.LabelAssociationType.Message, mod.addMessageLabel.labelId, jid, mod.addMessageLabel.messageId, '0', '0'],
            type: 'regular',
            apiVersion: 3,
            operation: OP.SET
        };
    }
    else if ('removeMessageLabel' in mod) {
        patch = {
            syncAction: {
                labelAssociationAction: {
                    labeled: false
                }
            },
            index: [
                LabelAssociation_js_1.LabelAssociationType.Message,
                mod.removeMessageLabel.labelId,
                jid,
                mod.removeMessageLabel.messageId,
                '0',
                '0'
            ],
            type: 'regular',
            apiVersion: 3,
            operation: OP.SET
        };
    }
    else {
        throw new boom_1.Boom('not supported');
    }
    patch.syncAction.timestamp = Date.now();
    return patch;
};
exports.chatModificationToAppPatch = chatModificationToAppPatch;
const processSyncAction = (syncAction, ev, me, initialSyncOpts, logger) => {
    const isInitialSync = !!initialSyncOpts;
    const accountSettings = initialSyncOpts?.accountSettings;
    logger?.trace({ syncAction, initialSync: !!initialSyncOpts }, 'processing sync action');
    const { syncAction: { value: action }, index: [type, id, msgId, fromMe] } = syncAction;
    if (action?.muteAction) {
        ev.emit('chats.update', [
            {
                id,
                muteEndTime: action.muteAction?.muted ? (0, generics_js_1.toNumber)(action.muteAction.muteEndTimestamp) : null,
                conditional: getChatUpdateConditional(id, undefined)
            }
        ]);
    }
    else if (action?.archiveChatAction || type === 'archive' || type === 'unarchive') {
        const archiveAction = action?.archiveChatAction;
        const isArchived = archiveAction ? archiveAction.archived : type === 'archive';
        const msgRange = !accountSettings?.unarchiveChats ? undefined : archiveAction?.messageRange;
        ev.emit('chats.update', [
            {
                id,
                archived: isArchived,
                conditional: getChatUpdateConditional(id, msgRange)
            }
        ]);
    }
    else if (action?.markChatAsReadAction) {
        const markReadAction = action.markChatAsReadAction;
        const isNullUpdate = isInitialSync && markReadAction.read;
        ev.emit('chats.update', [
            {
                id,
                unreadCount: isNullUpdate ? null : !!markReadAction?.read ? 0 : -1,
                conditional: getChatUpdateConditional(id, markReadAction?.messageRange)
            }
        ]);
    }
    else if (action?.deleteMessageForMeAction || type === 'deleteMessageForMe') {
        ev.emit('messages.delete', {
            keys: [
                {
                    remoteJid: id,
                    id: msgId,
                    fromMe: fromMe === '1'
                }
            ]
        });
    }
    else if (action?.contactAction) {
        const results = (0, sync_action_utils_js_1.processContactAction)(action.contactAction, id, logger);
        (0, sync_action_utils_js_1.emitSyncActionResults)(ev, results);
    }
    else if (action?.pushNameSetting) {
        const name = action?.pushNameSetting?.name;
        if (name && me?.name !== name) {
            ev.emit('creds.update', { me: { ...me, name } });
        }
    }
    else if (action?.pinAction) {
        ev.emit('chats.update', [
            {
                id,
                pinned: action.pinAction?.pinned ? (0, generics_js_1.toNumber)(action.timestamp) : null,
                conditional: getChatUpdateConditional(id, undefined)
            }
        ]);
    }
    else if (action?.unarchiveChatsSetting) {
        const unarchiveChats = !!action.unarchiveChatsSetting.unarchiveChats;
        ev.emit('creds.update', { accountSettings: { unarchiveChats } });
        logger?.info(`archive setting updated => '${action.unarchiveChatsSetting.unarchiveChats}'`);
        if (accountSettings) {
            accountSettings.unarchiveChats = unarchiveChats;
        }
    }
    else if (action?.starAction || type === 'star') {
        let starred = action?.starAction?.starred;
        if (typeof starred !== 'boolean') {
            starred = syncAction.index[syncAction.index.length - 1] === '1';
        }
        ev.emit('messages.update', [
            {
                key: { remoteJid: id, id: msgId, fromMe: fromMe === '1' },
                update: { starred }
            }
        ]);
    }
    else if (action?.deleteChatAction || type === 'deleteChat') {
        if (!isInitialSync) {
            ev.emit('chats.delete', [id]);
        }
    }
    else if (action?.labelEditAction) {
        const { name, color, deleted, predefinedId } = action.labelEditAction;
        ev.emit('labels.edit', {
            id: id,
            name: name,
            color: color,
            deleted: deleted,
            predefinedId: predefinedId ? String(predefinedId) : undefined
        });
    }
    else if (action?.labelAssociationAction) {
        ev.emit('labels.association', {
            type: action.labelAssociationAction.labeled ? 'add' : 'remove',
            association: type === LabelAssociation_js_1.LabelAssociationType.Chat
                ? {
                    type: LabelAssociation_js_1.LabelAssociationType.Chat,
                    chatId: syncAction.index[2],
                    labelId: syncAction.index[1]
                }
                : {
                    type: LabelAssociation_js_1.LabelAssociationType.Message,
                    chatId: syncAction.index[2],
                    messageId: syncAction.index[3],
                    labelId: syncAction.index[1]
                }
        });
    }
    else if (action?.localeSetting?.locale) {
        ev.emit('settings.update', { setting: 'locale', value: action.localeSetting.locale });
    }
    else if (action?.timeFormatAction) {
        ev.emit('settings.update', { setting: 'timeFormat', value: action.timeFormatAction });
    }
    else if (action?.pnForLidChatAction) {
        if (action.pnForLidChatAction.pnJid) {
            ev.emit('lid-mapping.update', { lid: id, pn: action.pnForLidChatAction.pnJid });
        }
    }
    else if (action?.privacySettingRelayAllCalls) {
        ev.emit('settings.update', {
            setting: 'privacySettingRelayAllCalls',
            value: action.privacySettingRelayAllCalls
        });
    }
    else if (action?.statusPrivacy) {
        ev.emit('settings.update', { setting: 'statusPrivacy', value: action.statusPrivacy });
    }
    else if (action?.lockChatAction) {
        ev.emit('chats.lock', { id: id, locked: !!action.lockChatAction.locked });
    }
    else if (action?.privacySettingDisableLinkPreviewsAction) {
        ev.emit('settings.update', {
            setting: 'disableLinkPreviews',
            value: action.privacySettingDisableLinkPreviewsAction
        });
    }
    else if (action?.notificationActivitySettingAction?.notificationActivitySetting) {
        ev.emit('settings.update', {
            setting: 'notificationActivitySetting',
            value: action.notificationActivitySettingAction.notificationActivitySetting
        });
    }
    else if (action?.lidContactAction) {
        ev.emit('contacts.upsert', [
            {
                id: id,
                name: action.lidContactAction.fullName ||
                    action.lidContactAction.firstName ||
                    action.lidContactAction.username ||
                    undefined,
                username: action.lidContactAction.username || undefined,
                lid: id,
                phoneNumber: undefined
            }
        ]);
    }
    else if (action?.privacySettingChannelsPersonalisedRecommendationAction) {
        ev.emit('settings.update', {
            setting: 'channelsPersonalisedRecommendation',
            value: action.privacySettingChannelsPersonalisedRecommendationAction
        });
    }
    else if (action?.groupHistoryToggleAction) {
        ev.emit('groups.update', [
            {
                id,
                groupHistoryToggleMode: action.groupHistoryToggleAction.groupHistoryToggleMode ?? GroupMetadata_js_1.GroupHistoryToggleMode.DEFAULT
            }
        ]);
    }
    else {
        logger?.debug({ syncAction, id }, 'unprocessable update');
    }
    function getChatUpdateConditional(id, msgRange) {
        return isInitialSync
            ? data => {
                const chat = data.historySets.chats[id] || data.chatUpserts[id];
                if (chat) {
                    return msgRange ? isValidPatchBasedOnMessageRange(chat, msgRange) : true;
                }
            }
            : undefined;
    }
    function isValidPatchBasedOnMessageRange(chat, msgRange) {
        const lastMsgTimestamp = Number(msgRange?.lastMessageTimestamp || msgRange?.lastSystemMessageTimestamp || 0);
        const chatLastMsgTimestamp = Number(chat?.lastMessageRecvTimestamp || 0);
        return lastMsgTimestamp >= chatLastMsgTimestamp;
    }
};
exports.processSyncAction = processSyncAction;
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
var chat_utils_exports = {};
__export(chat_utils_exports, {
  MAX_SYNC_ATTEMPTS: () => MAX_SYNC_ATTEMPTS,
  chatModificationToAppPatch: () => chatModificationToAppPatch,
  decodePatches: () => decodePatches,
  decodeSyncdMutations: () => decodeSyncdMutations,
  decodeSyncdPatch: () => decodeSyncdPatch,
  decodeSyncdSnapshot: () => decodeSyncdSnapshot,
  downloadExternalBlob: () => downloadExternalBlob,
  downloadExternalPatch: () => downloadExternalPatch,
  encodeSyncdPatch: () => encodeSyncdPatch,
  ensureLTHashStateVersion: () => ensureLTHashStateVersion,
  extractSyncdPatches: () => extractSyncdPatches,
  isAppStateSyncIrrecoverable: () => isAppStateSyncIrrecoverable,
  isMissingKeyError: () => isMissingKeyError,
  makeLtHashGenerator: () => makeLtHashGenerator,
  newLTHashState: () => newLTHashState,
  processSyncAction: () => processSyncAction
});
module.exports = __toCommonJS(chat_utils_exports);
var import_boom = require("@hapi/boom");
var import_WAProto = require("../../WAProto/index.js");
var import_LabelAssociation = require("../Types/LabelAssociation.js");
var import_WABinary = require("../WABinary/index.js");
var import_crypto = require("./crypto.js");
var import_generics = require("./generics.js");
var import_lt_hash = require("./lt-hash.js");
var import_messages_media = require("./messages-media.js");
var import_sync_action_utils = require("./sync-action-utils.js");
const expandAppStateKeys = (keydata) => {
  const e = (0, import_crypto.hkdf)(keydata, 160, { info: "WhatsApp Mutation Keys" });
  return { indexKey: e.slice(0, 32), valueEncryptionKey: e.slice(32, 64), valueMacKey: e.slice(64, 96), snapshotMacKey: e.slice(96, 128), patchMacKey: e.slice(128, 160) };
};
const mutationKeys = (keydata) => {
  const keys = expandAppStateKeys(keydata);
  return {
    indexKey: keys.indexKey,
    valueEncryptionKey: keys.valueEncryptionKey,
    valueMacKey: keys.valueMacKey,
    snapshotMacKey: keys.snapshotMacKey,
    patchMacKey: keys.patchMacKey
  };
};
const generateMac = (operation, data, keyId, key) => {
  const opByte = operation === import_WAProto.proto.SyncdMutation.SyncdOperation.SET ? 1 : 2;
  const keyIdBuffer = typeof keyId === "string" ? Buffer.from(keyId, "base64") : keyId;
  const keyData = new Uint8Array(1 + keyIdBuffer.length);
  keyData[0] = opByte;
  keyData.set(keyIdBuffer, 1);
  const last = new Uint8Array(8);
  last[7] = keyData.length;
  const total = new Uint8Array(keyData.length + data.length + last.length);
  total.set(keyData, 0);
  total.set(data, keyData.length);
  total.set(last, keyData.length + data.length);
  const hmac = (0, import_crypto.hmacSign)(total, key, "sha512");
  return hmac.subarray(0, 32);
};
const to64BitNetworkOrder = (e) => {
  const buff = Buffer.alloc(8);
  buff.writeUint32BE(e, 4);
  return buff;
};
const makeLtHashGenerator = ({ indexValueMap, hash }) => {
  indexValueMap = { ...indexValueMap };
  const addBuffs = [];
  const subBuffs = [];
  return {
    mix: ({ indexMac, valueMac, operation }) => {
      const indexMacBase64 = Buffer.from(indexMac).toString("base64");
      const prevOp = indexValueMap[indexMacBase64];
      if (operation === import_WAProto.proto.SyncdMutation.SyncdOperation.REMOVE) {
        if (!prevOp) {
          return;
        }
        delete indexValueMap[indexMacBase64];
      } else {
        addBuffs.push(valueMac);
        indexValueMap[indexMacBase64] = { valueMac };
      }
      if (prevOp) {
        subBuffs.push(prevOp.valueMac);
      }
    },
    finish: () => {
      const result = import_lt_hash.LT_HASH_ANTI_TAMPERING.subtractThenAdd(hash, subBuffs, addBuffs);
      return {
        hash: Buffer.from(result),
        indexValueMap
      };
    }
  };
};
const generateSnapshotMac = (lthash, version, name, key) => {
  const total = Buffer.concat([lthash, to64BitNetworkOrder(version), Buffer.from(name, "utf-8")]);
  return (0, import_crypto.hmacSign)(total, key, "sha256");
};
const generatePatchMac = (snapshotMac, valueMacs, version, type, key) => {
  const total = Buffer.concat([snapshotMac, ...valueMacs, to64BitNetworkOrder(version), Buffer.from(type, "utf-8")]);
  return (0, import_crypto.hmacSign)(total, key);
};
const newLTHashState = () => ({ version: 0, hash: Buffer.alloc(128), indexValueMap: {} });
const ensureLTHashStateVersion = (state) => {
  if (typeof state.version !== "number" || isNaN(state.version)) {
    state.version = 0;
  }
  return state;
};
const MAX_SYNC_ATTEMPTS = 2;
const isMissingKeyError = (error) => {
  return error?.data?.isMissingKey === true;
};
const isAppStateSyncIrrecoverable = (error, attempts) => {
  return attempts >= MAX_SYNC_ATTEMPTS || error?.name === "TypeError";
};
const encodeSyncdPatch = async ({ type, index, syncAction, apiVersion, operation }, myAppStateKeyId, state, getAppStateSyncKey) => {
  const key = !!myAppStateKeyId ? await getAppStateSyncKey(myAppStateKeyId) : void 0;
  if (!key) {
    throw new import_boom.Boom(`myAppStateKey ("${myAppStateKeyId}") not present`, { data: { isMissingKey: true } });
  }
  const encKeyId = Buffer.from(myAppStateKeyId, "base64");
  state = { ...state, indexValueMap: { ...state.indexValueMap } };
  const indexBuffer = Buffer.from(JSON.stringify(index));
  const dataProto = import_WAProto.proto.SyncActionData.fromObject({
    index: indexBuffer,
    value: syncAction,
    padding: new Uint8Array(0),
    version: apiVersion
  });
  const encoded = import_WAProto.proto.SyncActionData.encode(dataProto).finish();
  const keyValue = mutationKeys(key.keyData);
  const encValue = (0, import_crypto.aesEncrypt)(encoded, keyValue.valueEncryptionKey);
  const valueMac = generateMac(operation, encValue, encKeyId, keyValue.valueMacKey);
  const indexMac = (0, import_crypto.hmacSign)(indexBuffer, keyValue.indexKey);
  const generator = makeLtHashGenerator(state);
  generator.mix({ indexMac, valueMac, operation });
  Object.assign(state, generator.finish());
  state.version += 1;
  const snapshotMac = generateSnapshotMac(state.hash, state.version, type, keyValue.snapshotMacKey);
  const patch = {
    patchMac: generatePatchMac(snapshotMac, [valueMac], state.version, type, keyValue.patchMacKey),
    snapshotMac,
    keyId: { id: encKeyId },
    mutations: [
      {
        operation,
        record: {
          index: {
            blob: indexMac
          },
          value: {
            blob: Buffer.concat([encValue, valueMac])
          },
          keyId: { id: encKeyId }
        }
      }
    ]
  };
  const base64Index = indexMac.toString("base64");
  state.indexValueMap[base64Index] = { valueMac };
  return { patch, state };
};
const decodeSyncdMutations = async (msgMutations, initialState, getAppStateSyncKey, onMutation, validateMacs) => {
  const ltGenerator = makeLtHashGenerator(initialState);
  const derivedKeyCache = /* @__PURE__ */ new Map();
  for (const msgMutation of msgMutations) {
    const operation = "operation" in msgMutation ? msgMutation.operation : import_WAProto.proto.SyncdMutation.SyncdOperation.SET;
    const record = "record" in msgMutation && !!msgMutation.record ? msgMutation.record : msgMutation;
    let key;
    try {
      key = await getKey(record.keyId.id);
    } catch (err) {
      if (isMissingKeyError(err))
        throw err;
      continue;
    }
    const content = record.value.blob;
    const encContent = content.subarray(0, -32);
    const ogValueMac = content.subarray(-32);
    if (validateMacs) {
      const contentHmac = generateMac(operation, encContent, record.keyId.id, key.valueMacKey);
      if (Buffer.compare(contentHmac, ogValueMac) !== 0) {
        continue;
      }
    }
    let result;
    try {
      result = (0, import_crypto.aesDecrypt)(encContent, key.valueEncryptionKey);
    } catch {
      continue;
    }
    const syncAction = import_WAProto.proto.SyncActionData.decode(result);
    if (validateMacs) {
      const hmac = (0, import_crypto.hmacSign)(syncAction.index, key.indexKey);
      if (Buffer.compare(hmac, record.index.blob) !== 0) {
        throw new import_boom.Boom("HMAC index verification failed");
      }
    }
    const indexStr = Buffer.from(syncAction.index).toString();
    onMutation({ syncAction, index: JSON.parse(indexStr) });
    ltGenerator.mix({
      indexMac: record.index.blob,
      valueMac: ogValueMac,
      operation
    });
  }
  return ltGenerator.finish();
  async function getKey(keyId) {
    const base64Key = Buffer.from(keyId).toString("base64");
    const cached = derivedKeyCache.get(base64Key);
    if (cached) {
      return cached;
    }
    const keyEnc = await getAppStateSyncKey(base64Key);
    if (!keyEnc) {
      throw new import_boom.Boom(`failed to find key "${base64Key}" to decode mutation`, {
        data: { isMissingKey: true, msgMutations }
      });
    }
    const keys = mutationKeys(keyEnc.keyData);
    derivedKeyCache.set(base64Key, keys);
    return keys;
  }
};
const decodeSyncdPatch = async (msg, name, initialState, getAppStateSyncKey, onMutation, validateMacs) => {
  if (validateMacs) {
    const base64Key = Buffer.from(msg.keyId.id).toString("base64");
    const mainKeyObj = await getAppStateSyncKey(base64Key);
    if (!mainKeyObj) {
      throw new import_boom.Boom(`failed to find key "${base64Key}" to decode patch`, { data: { isMissingKey: true, msg } });
    }
    const mainKey = mutationKeys(mainKeyObj.keyData);
    const mutationmacs = msg.mutations.map((mutation) => mutation.record.value.blob.slice(-32));
    const patchMac = generatePatchMac(msg.snapshotMac, mutationmacs, (0, import_generics.toNumber)(msg.version.version), name, mainKey.patchMacKey);
    if (Buffer.compare(patchMac, msg.patchMac) !== 0) {
      throw new import_boom.Boom("Invalid patch mac");
    }
  }
  const result = await decodeSyncdMutations(msg.mutations, initialState, getAppStateSyncKey, onMutation, validateMacs);
  return result;
};
const extractSyncdPatches = async (result, options) => {
  const syncNode = (0, import_WABinary.getBinaryNodeChild)(result, "sync");
  const collectionNodes = (0, import_WABinary.getBinaryNodeChildren)(syncNode, "collection");
  const final = {};
  await Promise.all(collectionNodes.map(async (collectionNode) => {
    const patchesNode = (0, import_WABinary.getBinaryNodeChild)(collectionNode, "patches");
    const patches = (0, import_WABinary.getBinaryNodeChildren)(patchesNode || collectionNode, "patch");
    const snapshotNode = (0, import_WABinary.getBinaryNodeChild)(collectionNode, "snapshot");
    const syncds = [];
    const name = collectionNode.attrs.name;
    const hasMorePatches = collectionNode.attrs.has_more_patches === "true";
    let snapshot = void 0;
    if (snapshotNode && !!snapshotNode.content) {
      if (!Buffer.isBuffer(snapshotNode)) {
        snapshotNode.content = Buffer.from(Object.values(snapshotNode.content));
      }
      const blobRef = import_WAProto.proto.ExternalBlobReference.decode(snapshotNode.content);
      const data = await downloadExternalBlob(blobRef, options);
      snapshot = import_WAProto.proto.SyncdSnapshot.decode(data);
    }
    for (let { content } of patches) {
      if (content) {
        if (!Buffer.isBuffer(content)) {
          content = Buffer.from(Object.values(content));
        }
        const syncd = import_WAProto.proto.SyncdPatch.decode(content);
        if (!syncd.version) {
          syncd.version = { version: +collectionNode.attrs.version + 1 };
        }
        syncds.push(syncd);
      }
    }
    final[name] = { patches: syncds, hasMorePatches, snapshot };
  }));
  return final;
};
const downloadExternalBlob = async (blob, options) => {
  const stream = await (0, import_messages_media.downloadContentFromMessage)(blob, "md-app-state", { options });
  const bufferArray = [];
  for await (const chunk of stream) {
    bufferArray.push(chunk);
  }
  return Buffer.concat(bufferArray);
};
const downloadExternalPatch = async (blob, options) => {
  const buffer = await downloadExternalBlob(blob, options);
  const syncData = import_WAProto.proto.SyncdMutations.decode(buffer);
  return syncData;
};
const decodeSyncdSnapshot = async (name, snapshot, getAppStateSyncKey, minimumVersionNumber, validateMacs = true, logger) => {
  const newState = newLTHashState();
  newState.version = (0, import_generics.toNumber)(snapshot.version.version);
  const mutationMap = {};
  const areMutationsRequired = typeof minimumVersionNumber === "undefined" || newState.version > minimumVersionNumber;
  const { hash, indexValueMap } = await decodeSyncdMutations(snapshot.records, newState, getAppStateSyncKey, areMutationsRequired ? (mutation) => {
    const index = mutation.syncAction.index?.toString();
    mutationMap[index] = mutation;
  } : () => {
  }, validateMacs);
  newState.hash = hash;
  newState.indexValueMap = indexValueMap;
  if (validateMacs) {
    const base64Key = Buffer.from(snapshot.keyId.id).toString("base64");
    const keyEnc = await getAppStateSyncKey(base64Key);
    if (!keyEnc) {
      throw new import_boom.Boom(`failed to find key "${base64Key}" to decode mutation`, { data: { isMissingKey: true } });
    }
    const result = mutationKeys(keyEnc.keyData);
    const computedSnapshotMac = generateSnapshotMac(newState.hash, newState.version, name, result.snapshotMacKey);
    if (Buffer.compare(snapshot.mac, computedSnapshotMac) !== 0) {
      logger?.warn({ name, version: newState.version }, "LTHash verification failed on snapshot, continuing with partial state");
    }
  }
  return {
    state: newState,
    mutationMap
  };
};
const decodePatches = async (name, syncds, initial, getAppStateSyncKey, options, minimumVersionNumber, logger, validateMacs = true) => {
  const newState = {
    ...initial,
    indexValueMap: { ...initial.indexValueMap }
  };
  const mutationMap = {};
  for (const syncd of syncds) {
    const { version, keyId, snapshotMac } = syncd;
    if (syncd.externalMutations) {
      logger?.trace({ name, version }, "downloading external patch");
      const ref = await downloadExternalPatch(syncd.externalMutations, options);
      logger?.debug({ name, version, mutations: ref.mutations.length }, "downloaded external patch");
      syncd.mutations?.push(...ref.mutations);
    }
    const patchVersion = (0, import_generics.toNumber)(version.version);
    newState.version = patchVersion;
    const shouldMutate = typeof minimumVersionNumber === "undefined" || patchVersion > minimumVersionNumber;
    let decodeResult;
    try {
      decodeResult = await decodeSyncdPatch(syncd, name, newState, getAppStateSyncKey, shouldMutate ? (mutation) => {
        const index = mutation.syncAction.index?.toString();
        mutationMap[index] = mutation;
      } : () => {
      }, validateMacs);
    } catch (err) {
      if (isMissingKeyError(err))
        throw err;
      logger?.warn({ name, version: patchVersion, error: err.message }, "failed to decode patch, skipping");
      continue;
    }
    newState.hash = decodeResult.hash;
    newState.indexValueMap = decodeResult.indexValueMap;
    if (validateMacs) {
      const base64Key = Buffer.from(keyId.id).toString("base64");
      const keyEnc = await getAppStateSyncKey(base64Key);
      if (!keyEnc) {
        throw new import_boom.Boom(`failed to find key "${base64Key}" to decode mutation`, { data: { isMissingKey: true } });
      }
      const result = mutationKeys(keyEnc.keyData);
      const computedSnapshotMac = generateSnapshotMac(newState.hash, newState.version, name, result.snapshotMacKey);
      if (Buffer.compare(snapshotMac, computedSnapshotMac) !== 0) {
        logger?.warn({ name, version: newState.version }, "LTHash verification failed, skipping remaining patches");
        break;
      }
    }
    syncd.mutations = [];
  }
  return { state: newState, mutationMap };
};
const chatModificationToAppPatch = (mod, jid) => {
  const OP = import_WAProto.proto.SyncdMutation.SyncdOperation;
  const getMessageRange = (lastMessages) => {
    let messageRange;
    if (Array.isArray(lastMessages)) {
      const lastMsg = lastMessages[lastMessages.length - 1];
      messageRange = {
        lastMessageTimestamp: lastMsg?.messageTimestamp,
        messages: lastMessages?.length ? lastMessages.map((m) => {
          if (!m.key?.id || !m.key?.remoteJid) {
            throw new import_boom.Boom("Incomplete key", { statusCode: 400, data: m });
          }
          if ((0, import_WABinary.isJidGroup)(m.key.remoteJid) && !m.key.fromMe && !m.key.participant) {
            throw new import_boom.Boom("Expected not from me message to have participant", { statusCode: 400, data: m });
          }
          if (!m.messageTimestamp || !(0, import_generics.toNumber)(m.messageTimestamp)) {
            throw new import_boom.Boom("Missing timestamp in last message list", { statusCode: 400, data: m });
          }
          if (m.key.participant) {
            m.key.participant = (0, import_WABinary.jidNormalizedUser)(m.key.participant);
          }
          return m;
        }) : void 0
      };
    } else {
      messageRange = lastMessages;
    }
    return messageRange;
  };
  let patch;
  if ("mute" in mod) {
    patch = {
      syncAction: {
        muteAction: {
          muted: !!mod.mute,
          muteEndTimestamp: mod.mute || void 0
        }
      },
      index: ["mute", jid],
      type: "regular_high",
      apiVersion: 2,
      operation: OP.SET
    };
  } else if ("archive" in mod) {
    patch = {
      syncAction: {
        archiveChatAction: {
          archived: !!mod.archive,
          messageRange: getMessageRange(mod.lastMessages)
        }
      },
      index: ["archive", jid],
      type: "regular_low",
      apiVersion: 3,
      operation: OP.SET
    };
  } else if ("markRead" in mod) {
    patch = {
      syncAction: {
        markChatAsReadAction: {
          read: mod.markRead,
          messageRange: getMessageRange(mod.lastMessages)
        }
      },
      index: ["markChatAsRead", jid],
      type: "regular_low",
      apiVersion: 3,
      operation: OP.SET
    };
  } else if ("deleteForMe" in mod) {
    const { timestamp, key, deleteMedia } = mod.deleteForMe;
    patch = {
      syncAction: {
        deleteMessageForMeAction: {
          deleteMedia,
          messageTimestamp: timestamp
        }
      },
      index: ["deleteMessageForMe", jid, key.id, key.fromMe ? "1" : "0", "0"],
      type: "regular_high",
      apiVersion: 3,
      operation: OP.SET
    };
  } else if ("clear" in mod) {
    patch = {
      syncAction: {
        clearChatAction: {
          messageRange: getMessageRange(mod.lastMessages)
        }
      },
      index: ["clearChat", jid, "1", "0"],
      type: "regular_high",
      apiVersion: 6,
      operation: OP.SET
    };
  } else if ("pin" in mod) {
    patch = {
      syncAction: {
        pinAction: {
          pinned: !!mod.pin
        }
      },
      index: ["pin_v1", jid],
      type: "regular_low",
      apiVersion: 5,
      operation: OP.SET
    };
  } else if ("contact" in mod) {
    patch = {
      syncAction: {
        contactAction: mod.contact || {}
      },
      index: ["contact", jid],
      type: "critical_unblock_low",
      apiVersion: 2,
      operation: mod.contact ? OP.SET : OP.REMOVE
    };
  } else if ("disableLinkPreviews" in mod) {
    patch = {
      syncAction: {
        privacySettingDisableLinkPreviewsAction: mod.disableLinkPreviews || {}
      },
      index: ["setting_disableLinkPreviews"],
      type: "regular",
      apiVersion: 8,
      operation: OP.SET
    };
  } else if ("star" in mod) {
    const key = mod.star.messages[0];
    patch = {
      syncAction: {
        starAction: {
          starred: !!mod.star.star
        }
      },
      index: ["star", jid, key.id, key.fromMe ? "1" : "0", "0"],
      type: "regular_low",
      apiVersion: 2,
      operation: OP.SET
    };
  } else if ("delete" in mod) {
    patch = {
      syncAction: {
        deleteChatAction: {
          messageRange: getMessageRange(mod.lastMessages)
        }
      },
      index: ["deleteChat", jid, "1"],
      type: "regular_high",
      apiVersion: 6,
      operation: OP.SET
    };
  } else if ("pushNameSetting" in mod) {
    patch = {
      syncAction: {
        pushNameSetting: {
          name: mod.pushNameSetting
        }
      },
      index: ["setting_pushName"],
      type: "critical_block",
      apiVersion: 1,
      operation: OP.SET
    };
  } else if ("quickReply" in mod) {
    patch = {
      syncAction: {
        quickReplyAction: {
          count: 0,
          deleted: mod.quickReply.deleted || false,
          keywords: [],
          message: mod.quickReply.message || "",
          shortcut: mod.quickReply.shortcut || ""
        }
      },
      index: ["quick_reply", mod.quickReply.timestamp || String(Math.floor(Date.now() / 1e3))],
      type: "regular",
      apiVersion: 2,
      operation: OP.SET
    };
  } else if ("addLabel" in mod) {
    patch = {
      syncAction: {
        labelEditAction: {
          name: mod.addLabel.name,
          color: mod.addLabel.color,
          predefinedId: mod.addLabel.predefinedId,
          deleted: mod.addLabel.deleted
        }
      },
      index: ["label_edit", mod.addLabel.id],
      type: "regular",
      apiVersion: 3,
      operation: OP.SET
    };
  } else if ("addChatLabel" in mod) {
    patch = {
      syncAction: {
        labelAssociationAction: {
          labeled: true
        }
      },
      index: [import_LabelAssociation.LabelAssociationType.Chat, mod.addChatLabel.labelId, jid],
      type: "regular",
      apiVersion: 3,
      operation: OP.SET
    };
  } else if ("removeChatLabel" in mod) {
    patch = {
      syncAction: {
        labelAssociationAction: {
          labeled: false
        }
      },
      index: [import_LabelAssociation.LabelAssociationType.Chat, mod.removeChatLabel.labelId, jid],
      type: "regular",
      apiVersion: 3,
      operation: OP.SET
    };
  } else if ("addMessageLabel" in mod) {
    patch = {
      syncAction: {
        labelAssociationAction: {
          labeled: true
        }
      },
      index: [import_LabelAssociation.LabelAssociationType.Message, mod.addMessageLabel.labelId, jid, mod.addMessageLabel.messageId, "0", "0"],
      type: "regular",
      apiVersion: 3,
      operation: OP.SET
    };
  } else if ("removeMessageLabel" in mod) {
    patch = {
      syncAction: {
        labelAssociationAction: {
          labeled: false
        }
      },
      index: [
        import_LabelAssociation.LabelAssociationType.Message,
        mod.removeMessageLabel.labelId,
        jid,
        mod.removeMessageLabel.messageId,
        "0",
        "0"
      ],
      type: "regular",
      apiVersion: 3,
      operation: OP.SET
    };
  } else {
    throw new import_boom.Boom("not supported");
  }
  patch.syncAction.timestamp = Date.now();
  return patch;
};
const processSyncAction = (syncAction, ev, me, initialSyncOpts, logger) => {
  const isInitialSync = !!initialSyncOpts;
  const accountSettings = initialSyncOpts?.accountSettings;
  logger?.trace({ syncAction, initialSync: !!initialSyncOpts }, "processing sync action");
  const { syncAction: { value: action }, index: [type, id, msgId, fromMe] } = syncAction;
  if (action?.muteAction) {
    ev.emit("chats.update", [
      {
        id,
        muteEndTime: action.muteAction?.muted ? (0, import_generics.toNumber)(action.muteAction.muteEndTimestamp) : null,
        conditional: getChatUpdateConditional(id, void 0)
      }
    ]);
  } else if (action?.archiveChatAction || type === "archive" || type === "unarchive") {
    const archiveAction = action?.archiveChatAction;
    const isArchived = archiveAction ? archiveAction.archived : type === "archive";
    const msgRange = !accountSettings?.unarchiveChats ? void 0 : archiveAction?.messageRange;
    ev.emit("chats.update", [
      {
        id,
        archived: isArchived,
        conditional: getChatUpdateConditional(id, msgRange)
      }
    ]);
  } else if (action?.markChatAsReadAction) {
    const markReadAction = action.markChatAsReadAction;
    const isNullUpdate = isInitialSync && markReadAction.read;
    ev.emit("chats.update", [
      {
        id,
        unreadCount: isNullUpdate ? null : !!markReadAction?.read ? 0 : -1,
        conditional: getChatUpdateConditional(id, markReadAction?.messageRange)
      }
    ]);
  } else if (action?.deleteMessageForMeAction || type === "deleteMessageForMe") {
    ev.emit("messages.delete", {
      keys: [
        {
          remoteJid: id,
          id: msgId,
          fromMe: fromMe === "1"
        }
      ]
    });
  } else if (action?.contactAction) {
    const results = (0, import_sync_action_utils.processContactAction)(action.contactAction, id, logger);
    (0, import_sync_action_utils.emitSyncActionResults)(ev, results);
  } else if (action?.pushNameSetting) {
    const name = action?.pushNameSetting?.name;
    if (name && me?.name !== name) {
      ev.emit("creds.update", { me: { ...me, name } });
    }
  } else if (action?.pinAction) {
    ev.emit("chats.update", [
      {
        id,
        pinned: action.pinAction?.pinned ? (0, import_generics.toNumber)(action.timestamp) : null,
        conditional: getChatUpdateConditional(id, void 0)
      }
    ]);
  } else if (action?.unarchiveChatsSetting) {
    const unarchiveChats = !!action.unarchiveChatsSetting.unarchiveChats;
    ev.emit("creds.update", { accountSettings: { unarchiveChats } });
    logger?.info(`archive setting updated => '${action.unarchiveChatsSetting.unarchiveChats}'`);
    if (accountSettings) {
      accountSettings.unarchiveChats = unarchiveChats;
    }
  } else if (action?.starAction || type === "star") {
    let starred = action?.starAction?.starred;
    if (typeof starred !== "boolean") {
      starred = syncAction.index[syncAction.index.length - 1] === "1";
    }
    ev.emit("messages.update", [
      {
        key: { remoteJid: id, id: msgId, fromMe: fromMe === "1" },
        update: { starred }
      }
    ]);
  } else if (action?.deleteChatAction || type === "deleteChat") {
    if (!isInitialSync) {
      ev.emit("chats.delete", [id]);
    }
  } else if (action?.labelEditAction) {
    const { name, color, deleted, predefinedId } = action.labelEditAction;
    ev.emit("labels.edit", {
      id,
      name,
      color,
      deleted,
      predefinedId: predefinedId ? String(predefinedId) : void 0
    });
  } else if (action?.labelAssociationAction) {
    ev.emit("labels.association", {
      type: action.labelAssociationAction.labeled ? "add" : "remove",
      association: type === import_LabelAssociation.LabelAssociationType.Chat ? {
        type: import_LabelAssociation.LabelAssociationType.Chat,
        chatId: syncAction.index[2],
        labelId: syncAction.index[1]
      } : {
        type: import_LabelAssociation.LabelAssociationType.Message,
        chatId: syncAction.index[2],
        messageId: syncAction.index[3],
        labelId: syncAction.index[1]
      }
    });
  } else if (action?.localeSetting?.locale) {
    ev.emit("settings.update", { setting: "locale", value: action.localeSetting.locale });
  } else if (action?.timeFormatAction) {
    ev.emit("settings.update", { setting: "timeFormat", value: action.timeFormatAction });
  } else if (action?.pnForLidChatAction) {
    if (action.pnForLidChatAction.pnJid) {
      ev.emit("lid-mapping.update", { lid: id, pn: action.pnForLidChatAction.pnJid });
    }
  } else if (action?.privacySettingRelayAllCalls) {
    ev.emit("settings.update", {
      setting: "privacySettingRelayAllCalls",
      value: action.privacySettingRelayAllCalls
    });
  } else if (action?.statusPrivacy) {
    ev.emit("settings.update", { setting: "statusPrivacy", value: action.statusPrivacy });
  } else if (action?.lockChatAction) {
    ev.emit("chats.lock", { id, locked: !!action.lockChatAction.locked });
  } else if (action?.privacySettingDisableLinkPreviewsAction) {
    ev.emit("settings.update", {
      setting: "disableLinkPreviews",
      value: action.privacySettingDisableLinkPreviewsAction
    });
  } else if (action?.notificationActivitySettingAction?.notificationActivitySetting) {
    ev.emit("settings.update", {
      setting: "notificationActivitySetting",
      value: action.notificationActivitySettingAction.notificationActivitySetting
    });
  } else if (action?.lidContactAction) {
    ev.emit("contacts.upsert", [
      {
        id,
        name: action.lidContactAction.fullName || action.lidContactAction.firstName || action.lidContactAction.username || void 0,
        username: action.lidContactAction.username || void 0,
        lid: id,
        phoneNumber: void 0
      }
    ]);
  } else if (action?.privacySettingChannelsPersonalisedRecommendationAction) {
    ev.emit("settings.update", {
      setting: "channelsPersonalisedRecommendation",
      value: action.privacySettingChannelsPersonalisedRecommendationAction
    });
  } else {
    logger?.debug({ syncAction, id }, "unprocessable update");
  }
  function getChatUpdateConditional(id2, msgRange) {
    return isInitialSync ? (data) => {
      const chat = data.historySets.chats[id2] || data.chatUpserts[id2];
      if (chat) {
        return msgRange ? isValidPatchBasedOnMessageRange(chat, msgRange) : true;
      }
    } : void 0;
  }
  function isValidPatchBasedOnMessageRange(chat, msgRange) {
    const lastMsgTimestamp = Number(msgRange?.lastMessageTimestamp || msgRange?.lastSystemMessageTimestamp || 0);
    const chatLastMsgTimestamp = Number(chat?.lastMessageRecvTimestamp || 0);
    return lastMsgTimestamp >= chatLastMsgTimestamp;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MAX_SYNC_ATTEMPTS,
  chatModificationToAppPatch,
  decodePatches,
  decodeSyncdMutations,
  decodeSyncdPatch,
  decodeSyncdSnapshot,
  downloadExternalBlob,
  downloadExternalPatch,
  encodeSyncdPatch,
  ensureLTHashStateVersion,
  extractSyncdPatches,
  isAppStateSyncIrrecoverable,
  isMissingKeyError,
  makeLtHashGenerator,
  newLTHashState,
  processSyncAction
});
>>>>>>> origin/main
