<<<<<<< HEAD
"use strict";
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeInMemoryStore = exports.waLabelAssociationKey = exports.waMessageID = exports.waChatKey = void 0;
const keyed_db_1 = __importDefault(require("@adiwajshing/keyed-db"));
const fs_1 = require("fs");
const index_js_1 = require("../Types/index.js");
const LabelAssociation_js_1 = require("../Types/LabelAssociation.js");
const index_js_2 = require("../Defaults/index.js");
const index_js_3 = require("../Utils/index.js");
const index_js_4 = require("../WABinary/index.js");
const make_ordered_dictionary_js_1 = require("./make-ordered-dictionary.js");
const object_repository_js_1 = require("./object-repository.js");
const waChatKey = (pin) => ({
    key: (c) => (pin ? (c.pinned ? '1' : '0') : '') + (c.archived ? '0' : '1') + (c.conversationTimestamp ? c.conversationTimestamp.toString(16).padStart(8, '0') : '') + c.id,
    compare: (k1, k2) => k2.localeCompare(k1)
});
exports.waChatKey = waChatKey;
const waMessageID = (m) => m.key.id || '';
exports.waMessageID = waMessageID;
exports.waLabelAssociationKey = {
    key: (la) => (la.type === LabelAssociation_js_1.LabelAssociationType.Chat ? la.chatId + la.labelId : la.chatId + la.messageId + la.labelId),
    compare: (k1, k2) => k2.localeCompare(k1)
};
const makeMessagesDictionary = () => (0, make_ordered_dictionary_js_1.makeOrderedDictionary)(exports.waMessageID);
const makeInMemoryStore = (config = {}) => {
    const socket = config.socket;
    const chatKey = config.chatKey || (0, exports.waChatKey)(true);
    const labelAssociationKey = config.labelAssociationKey || exports.waLabelAssociationKey;
    const logger = config.logger || index_js_2.DEFAULT_CONNECTION_CONFIG.logger.child({ stream: 'in-mem-store' });
    const KeyedDB = keyed_db_1.default?.default ?? keyed_db_1.default;
    const chats = new KeyedDB(chatKey, c => c.id);
    const messages = {};
    const contacts = {};
    const groupMetadata = {};
    const presences = {};
    const state = { connection: 'close' };
    const labels = new object_repository_js_1.ObjectRepository();
    const labelAssociations = new KeyedDB(labelAssociationKey, labelAssociationKey.key);
    const assertMessageList = (jid) => {
        if (!messages[jid]) {
            messages[jid] = makeMessagesDictionary();
        }
        return messages[jid];
    };
    const contactsUpsert = (newContacts) => {
        const oldContacts = new Set(Object.keys(contacts));
        for (const contact of newContacts) {
            oldContacts.delete(contact.id);
            contacts[contact.id] = Object.assign(contacts[contact.id] || {}, contact);
        }
        return oldContacts;
    };
    const labelsUpsert = (newLabels) => {
        for (const label of newLabels) {
            labels.upsertById(label.id, label);
        }
    };
    const bind = (ev) => {
        ev.on('connection.update', update => {
            Object.assign(state, update);
        });
        ev.on('messaging-history.set', ({ chats: newChats, contacts: newContacts, messages: newMessages, isLatest, syncType }) => {
            if (syncType === index_js_1.WAProto.HistorySync.HistorySyncType.ON_DEMAND) {
                return;
            }
            if (isLatest) {
                chats.clear();
                for (const id in messages) {
                    delete messages[id];
                }
            }
            const chatsAdded = chats.insertIfAbsent(...newChats).length;
            logger.debug({ chatsAdded }, 'synced chats');
            const oldContacts = contactsUpsert(newContacts);
            if (isLatest) {
                for (const jid of oldContacts) {
                    delete contacts[jid];
                }
            }
            logger.debug({ deletedContacts: isLatest ? oldContacts.size : 0, newContacts }, 'synced contacts');
            for (const msg of newMessages) {
                const jid = msg.key.remoteJidAlt || msg.key.remoteJid;
                const list = assertMessageList(jid);
                list.upsert(msg, 'prepend');
            }
            logger.debug({ messages: newMessages.length }, 'synced messages');
        });
        ev.on('contacts.upsert', contacts => {
            contactsUpsert(contacts);
        });
        ev.on('contacts.update', async (updates) => {
            var _a;
            for (const update of updates) {
                let contact;
                if (contacts[update.id]) {
                    contact = contacts[update.id];
                }
                else {
                    const contactHashes = await Promise.all(Object.keys(contacts).map(async (contactId) => {
                        const { user } = (0, index_js_4.jidDecode)(contactId);
                        return [contactId, (await (0, index_js_3.md5)(Buffer.from(user + 'WA_ADD_NOTIF', 'utf8'))).toString('base64').slice(0, 3)];
                    }));
                    contact = contacts[((_a = contactHashes.find(([, b]) => b === update.id)) === null || _a === void 0 ? void 0 : _a[0]) || ''];
                }
                if (contact) {
                    if (update.imgUrl === 'changed') {
                        contact.imgUrl = socket ? await (socket === null || socket === void 0 ? void 0 : socket.profilePictureUrl(contact.id)) : undefined;
                    }
                    else if (update.imgUrl === 'removed') {
                        delete contact.imgUrl;
                    }
                }
                else {
                    return logger.debug({ update }, 'got update for non-existant contact');
                }
                Object.assign(contacts[contact.id], contact);
            }
        });
        ev.on('chats.upsert', newChats => {
            chats.upsert(...newChats);
        });
        ev.on('chats.update', updates => {
            for (let update of updates) {
                const result = chats.update(update.id, chat => {
                    if (update.unreadCount > 0) {
                        update = { ...update };
                        update.unreadCount = (chat.unreadCount || 0) + update.unreadCount;
                    }
                    Object.assign(chat, update);
                });
                if (!result) {
                    logger.debug({ update }, 'got update for non-existant chat');
                }
            }
        });
        ev.on('labels.edit', (label) => {
            if (label.deleted) {
                return labels.deleteById(label.id);
            }
            if (labels.count() < 20) {
                return labels.upsertById(label.id, label);
            }
            logger.error('Labels count exceed');
        });
        ev.on('labels.association', ({ type, association }) => {
            switch (type) {
                case 'add':
                    labelAssociations.upsert(association);
                    break;
                case 'remove':
                    labelAssociations.delete(association);
                    break;
                default:
                    console.error(`unknown operation type [${type}]`);
            }
        });
        ev.on('presence.update', ({ id, presences: update }) => {
            presences[id] = presences[id] || {};
            Object.assign(presences[id], update);
        });
        ev.on('chats.delete', deletions => {
            for (const item of deletions) {
                if (chats.get(item)) {
                    chats.deleteById(item);
                }
            }
        });
        ev.on('messages.upsert', ({ messages: newMessages, type }) => {
            switch (type) {
                case 'append':
                case 'notify':
                    for (const msg of newMessages) {
                        const jid = (0, index_js_4.jidNormalizedUser)(msg.key.remoteJidAlt || msg.key.remoteJid);
                        const list = assertMessageList(jid);
                        list.upsert(msg, 'append');
                        if (type === 'notify' && !chats.get(jid)) {
                            ev.emit('chats.upsert', [
                                {
                                    id: jid,
                                    conversationTimestamp: (0, index_js_3.toNumber)(msg.messageTimestamp),
                                    unreadCount: 1
                                }
                            ]);
                        }
                    }
                    break;
            }
        });
        ev.on('messages.update', updates => {
            var _a;
            for (const { update, key } of updates) {
                const list = assertMessageList((0, index_js_4.jidNormalizedUser)(key.remoteJid));
                if (update === null || update === void 0 ? void 0 : update.status) {
                    const listStatus = (_a = list.get(key.id)) === null || _a === void 0 ? void 0 : _a.status;
                    if (listStatus && (update === null || update === void 0 ? void 0 : update.status) <= listStatus) {
                        logger.debug({ update, storedStatus: listStatus }, 'status stored newer then update');
                        delete update.status;
                        logger.debug({ update }, 'new update object');
                    }
                }
                const result = list.updateAssign(key.id, update);
                if (!result) {
                    logger.debug({ update }, 'got update for non-existent message');
                }
            }
        });
        ev.on('messages.delete', item => {
            if ('all' in item) {
                const list = messages[item.jid];
                list === null || list === void 0 ? void 0 : list.clear();
            }
            else {
                const jid = item.keys[0].remoteJidAlt || item.keys[0].remoteJid;
                const list = messages[jid];
                if (list) {
                    const idSet = new Set(item.keys.map(k => k.id));
                    list.filter(m => !idSet.has(m.key.id));
                }
            }
        });
        ev.on('groups.update', updates => {
            for (const update of updates) {
                const id = update.id;
                if (groupMetadata[id]) {
                    Object.assign(groupMetadata[id], update);
                }
                else {
                    logger.debug({ update }, 'got update for non-existant group metadata');
                }
            }
        });
        ev.on('group-participants.update', ({ id, participants, action }) => {
            const metadata = groupMetadata[id];
            if (metadata) {
                switch (action) {
                    case 'add':
                        metadata.participants.push(...participants.map(participant => ({ id: participant.id, phoneNumber: participant.phoneNumber, admin: participant.admin })));
                        break;
                    case 'demote':
                    case 'promote':
                        for (const participant of metadata.participants) {
                            for (const participantData of participants) {
                                if (participantData.id === participant.id || participantData.phoneNumber === participant.phoneNumber) {
                                    participant.admin = action === 'promote' && 'admin';
                                }
                            }
                        }
                        break;
                    case 'remove':
                        const removeSet = new Set();
                        for (const p of participants) {
                            if (p.id)
                                removeSet.add(p.id);
                            if (p.phoneNumber)
                                removeSet.add(p.phoneNumber);
                        }
                        metadata.participants = metadata.participants.reduce((acc, p) => {
                            if (!removeSet.has(p.id) && !removeSet.has(p.phoneNumber))
                                acc.push(p);
                            return acc;
                        }, []);
                        break;
                }
            }
        });
        ev.on('message-receipt.update', updates => {
            for (const { key, receipt } of updates) {
                const obj = messages[key.remoteJidAlt || key.remoteJid];
                const msg = obj === null || obj === void 0 ? void 0 : obj.get(key.id);
                if (msg) {
                    (0, index_js_3.updateMessageWithReceipt)(msg, receipt);
                }
            }
        });
        ev.on('messages.reaction', (reactions) => {
            for (const { key, reaction } of reactions) {
                const obj = messages[key.remoteJidAlt || key.remoteJid];
                const msg = obj === null || obj === void 0 ? void 0 : obj.get(key.id);
                if (msg) {
                    (0, index_js_3.updateMessageWithReaction)(msg, reaction);
                }
            }
        });
    };
    const toJSON = () => ({
        chats,
        contacts,
        messages,
        labels,
        labelAssociations
    });
    const fromJSON = (json) => {
        chats.upsert(...json.chats);
        labelAssociations.upsert(...json.labelAssociations || []);
        contactsUpsert(Object.values(json.contacts));
        labelsUpsert(Object.values(json.labels || {}));
        for (const jid in json.messages) {
            const list = assertMessageList(jid);
            for (const msg of json.messages[jid]) {
                list.upsert(index_js_1.WAProto.WebMessageInfo.fromObject(msg), 'append');
            }
        }
    };
    return {
        chats,
        contacts,
        messages,
        groupMetadata,
        state,
        presences,
        labels,
        labelAssociations,
        bind,
        loadMessages: async (jid, count, cursor) => {
            const list = assertMessageList(jid);
            const mode = !cursor || 'before' in cursor ? 'before' : 'after';
            const cursorKey = !!cursor ? ('before' in cursor ? cursor.before : cursor.after) : undefined;
            const cursorValue = cursorKey ? list.get(cursorKey.id) : undefined;
            let messages;
            if (list && mode === 'before' && (!cursorKey || cursorValue)) {
                if (cursorValue) {
                    const msgIdx = list.array.findIndex(m => m.key.id === (cursorKey === null || cursorKey === void 0 ? void 0 : cursorKey.id));
                    messages = list.array.slice(0, msgIdx);
                }
                else {
                    messages = list.array;
                }
                const diff = count - messages.length;
                if (diff < 0) {
                    messages = messages.slice(-count);
                }
            }
            else {
                messages = [];
            }
            return messages;
        },
        getLabels: () => {
            return labels;
        },
        getChatLabels: (chatId) => {
            return labelAssociations.filter((la) => la.chatId === chatId).all();
        },
        getMessageLabels: (messageId) => {
            const associations = labelAssociations
                .filter((la) => la.messageId === messageId)
                .all();
            return associations.map(({ labelId }) => labelId);
        },
        loadMessage: async (jid, id) => { var _a; return (_a = messages[jid]) === null || _a === void 0 ? void 0 : _a.get(id); },
        mostRecentMessage: async (jid) => {
            var _a;
            const message = (_a = messages[jid]) === null || _a === void 0 ? void 0 : _a.array.slice(-1)[0];
            return message;
        },
        fetchImageUrl: async (jid, sock) => {
            const contact = contacts[jid];
            if (!contact) {
                return sock === null || sock === void 0 ? void 0 : sock.profilePictureUrl(jid);
            }
            if (typeof contact.imgUrl === 'undefined') {
                contact.imgUrl = await (sock === null || sock === void 0 ? void 0 : sock.profilePictureUrl(jid));
            }
            return contact.imgUrl;
        },
        fetchGroupMetadata: async (jid, sock) => {
            if (!groupMetadata[jid]) {
                const metadata = await (sock === null || sock === void 0 ? void 0 : sock.groupMetadata(jid));
                if (metadata) {
                    groupMetadata[jid] = metadata;
                }
            }
            return groupMetadata[jid];
        },
        fetchMessageReceipts: async ({ remoteJid, id }) => {
            const list = messages[remoteJid];
            const msg = list === null || list === void 0 ? void 0 : list.get(id);
            return msg === null || msg === void 0 ? void 0 : msg.userReceipt;
        },
        toJSON,
        fromJSON,
        writeToFile: (path) => {
            (0, fs_1.writeFileSync)(path, JSON.stringify(toJSON()));
        },
        readFromFile: (path) => {
            if ((0, fs_1.existsSync)(path)) {
                logger.debug({ path }, 'reading from file');
                const jsonStr = (0, fs_1.readFileSync)(path, { encoding: 'utf-8' });
                const json = JSON.parse(jsonStr);
                fromJSON(json);
            }
        }
    };
};
exports.makeInMemoryStore = makeInMemoryStore;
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
var make_in_memory_store_exports = {};
__export(make_in_memory_store_exports, {
  default: () => make_in_memory_store_default,
  makeInMemoryStore: () => makeInMemoryStore
});
module.exports = __toCommonJS(make_in_memory_store_exports);
var import_fs = require("fs");
var import_Defaults = require("../Defaults/index.js");
var import_Utils = require("../Utils/index.js");
var import_WABinary = require("../WABinary/index.js");
var import_keyed_db = __toESM(require("./keyed-db.js"));
var import_make_ordered_dictionary = __toESM(require("./make-ordered-dictionary.js"));
var import_object_repository = require("./object-repository.js");
const waChatKey = (pin) => (c1, c2) => {
  const pinnedDiff = pin ? Number(!!c2.pinned) - Number(!!c1.pinned) : 0;
  if (pinnedDiff) return pinnedDiff;
  const t1 = (0, import_Utils.toNumber)(c1.conversationTimestamp) || 0;
  const t2 = (0, import_Utils.toNumber)(c2.conversationTimestamp) || 0;
  if (t1 !== t2) return t2 - t1;
  return (c1.id || "").localeCompare(c2.id || "");
};
const waMessageID = (m) => m.key?.id || "";
const waLabelAssociationKey = (a1, a2) => (a1.type || "").localeCompare(a2.type || "") || (a1.chatId || "").localeCompare(a2.chatId || "") || (a1.labelId || "").localeCompare(a2.labelId || "");
const labelAssociationId = (a) => (a.type || "") + ":" + (a.chatId || a.messageId || "") + ":" + (a.labelId || "");
const makeMessagesDictionary = () => (0, import_make_ordered_dictionary.default)(waMessageID);
const makeInMemoryStore = (config = {}) => {
  const socket = config.socket;
  const chatKeyCompare = config.chatKey || waChatKey(true);
  const labelAssociationKeyCompare = config.labelAssociationKey || waLabelAssociationKey;
  const logger = config.logger || import_Defaults.DEFAULT_CONNECTION_CONFIG.logger?.child?.({
    stream: "in-mem-store"
  });
  const chats = new import_keyed_db.default(chatKeyCompare, (c) => c.id);
  const messages = {};
  const contacts = {};
  const groupMetadata = {};
  const presences = {};
  const state = {
    connection: "close"
  };
  const labels = new import_object_repository.ObjectRepository();
  const labelAssociations = new import_keyed_db.default(labelAssociationKeyCompare, labelAssociationId);
  const assertMessageList = (jid) => {
    if (!messages[jid]) {
      messages[jid] = makeMessagesDictionary();
    }
    return messages[jid];
  };
  const contactsUpsert = (newContacts) => {
    const oldContacts = new Set(Object.keys(contacts));
    for (const contact of newContacts) {
      oldContacts.delete(contact.id);
      contacts[contact.id] = Object.assign(contacts[contact.id] || {}, contact);
    }
    return oldContacts;
  };
  const labelsUpsert = (newLabels) => {
    for (const label of newLabels) {
      labels.upsertById(label.id, label);
    }
  };
  const bind = (ev) => {
    ev.on("connection.update", (update) => {
      Object.assign(state, update);
    });
    ev.on("messaging-history.set", ({
      chats: newChats,
      contacts: newContacts,
      messages: newMessages,
      isLatest,
      syncType
    }) => {
      if (isLatest) {
        chats.clear();
        for (const id of Object.keys(messages)) {
          delete messages[id];
        }
      }
      const chatsAdded = chats.insertIfAbsent(...newChats).length;
      logger?.debug?.({
        chatsAdded
      }, "synced chats");
      const oldContacts = contactsUpsert(newContacts);
      logger?.debug?.({
        deletedContacts: oldContacts.size,
        newContacts
      }, "synced contacts");
      for (const msg of newMessages) {
        const jid = (0, import_WABinary.jidNormalizedUser)(msg.key.remoteJid);
        const list = assertMessageList(jid);
        list.upsert(msg, "prepend");
      }
      logger?.debug?.({
        messages: newMessages.length
      }, "synced messages");
    });
    ev.on("contacts.upsert", (newContacts) => {
      contactsUpsert(newContacts);
    });
    ev.on("contacts.update", (updates) => {
      for (const update of updates) {
        let contact;
        if (update.id && (contact = contacts[update.id])) {
          Object.assign(contact, update);
        } else {
          logger?.debug?.({
            update
          }, "got update for non-existant contact");
        }
      }
    });
    ev.on("chats.upsert", (newChats) => {
      chats.upsert(...newChats);
    });
    ev.on("chats.update", (updates) => {
      for (let update of updates) {
        const existing = chats.get(update.id);
        if (existing) {
          chats.upsert(Object.assign(existing, update));
        } else {
          logger?.debug?.({
            update
          }, "got update for non-existant chat");
        }
      }
    });
    ev.on("labels.edit", (label) => {
      if (label.deleted) {
        labels.deleteById(label.id);
        return;
      }
      labels.upsertById(label.id, label);
    });
    ev.on("labels.association", ({
      type,
      association
    }) => {
      switch (type) {
        case "add":
          labelAssociations.upsert(association);
          break;
        case "remove":
          labelAssociations.deleteById(labelAssociationId(association));
          break;
        default:
          logger?.error?.(`unknown operation type ${type}`);
      }
    });
    ev.on("presence.update", ({
      id,
      presences: update
    }) => {
      presences[id] = presences[id] || {};
      Object.assign(presences[id], update);
    });
    ev.on("chats.delete", (deletions) => {
      for (const item of deletions) {
        if (chats.get(item)) {
          chats.deleteById(item);
        }
      }
    });
    ev.on("messages.upsert", ({
      messages: newMessages,
      type
    }) => {
      switch (type) {
        case "append":
        case "notify":
          for (const msg of newMessages) {
            const jid = (0, import_WABinary.jidNormalizedUser)(msg.key.remoteJid);
            const list = assertMessageList(jid);
            list.upsert(msg, "append");
            if (type === "notify") {
              if (!chats.get(jid)) {
                ev.emit("chats.upsert", [{
                  id: jid,
                  conversationTimestamp: (0, import_Utils.toNumber)(msg.messageTimestamp),
                  unreadCount: 1
                }]);
              }
            }
          }
          break;
      }
    });
    ev.on("messages.update", (updates) => {
      for (const {
        update,
        key
      } of updates) {
        const list = assertMessageList((0, import_WABinary.jidNormalizedUser)(key.remoteJid));
        if (update?.status) {
          const listStatus = list.get(key.id)?.status;
          if (listStatus && update.status <= listStatus) {
            logger?.debug?.({
              update,
              storedStatus: listStatus
            }, "status stored newer then update");
            delete update.status;
          }
        }
        const result = list.updateAssign(key.id, update);
        if (!result) {
          logger?.debug?.({
            update
          }, "got update for non-existent message");
        }
      }
    });
    ev.on("messages.delete", (item) => {
      if ("all" in item) {
        const list = messages[item.jid];
        list?.clear();
      } else {
        const jid = item.keys[0].remoteJid;
        const list = messages[(0, import_WABinary.jidNormalizedUser)(jid)];
        if (list) {
          const idSet = new Set(item.keys.map((k) => k.id));
          list.filter((m) => !idSet.has(m.key.id));
        }
      }
    });
    ev.on("messages.reaction", (reactions) => {
      for (const {
        key,
        reaction
      } of reactions) {
        const obj = messages[(0, import_WABinary.jidNormalizedUser)(key.remoteJid)];
        const msg = obj?.get(key.id);
        if (msg) {
          (0, import_Utils.updateMessageWithReaction)(msg, reaction);
        }
      }
    });
    ev.on("message-receipt.update", (updates) => {
      for (const {
        key,
        receipt
      } of updates) {
        const obj = messages[(0, import_WABinary.jidNormalizedUser)(key.remoteJid)];
        const msg = obj?.get(key.id);
        if (msg) {
          (0, import_Utils.updateMessageWithReceipt)(msg, receipt);
        }
      }
    });
    ev.on("groups.update", (updates) => {
      for (const update of updates) {
        const id = update.id;
        if (groupMetadata[id]) {
          Object.assign(groupMetadata[id], update);
        } else {
          logger?.debug?.({
            update
          }, "got update for non-existant group metadata");
        }
      }
    });
    ev.on("group-participants.update", ({
      id,
      participants,
      action
    }) => {
      const metadata = groupMetadata[id];
      if (metadata) {
        switch (action) {
          case "add":
            metadata.participants.push(...participants.map((p) => ({
              id: p,
              isAdmin: false,
              isSuperAdmin: false
            })));
            break;
          case "demote":
          case "promote":
            for (const participant of metadata.participants) {
              if (participants.includes(participant.id)) {
                participant.isAdmin = action === "promote";
              }
            }
            break;
          case "remove":
            metadata.participants = metadata.participants.filter((p) => !participants.includes(p.id));
            break;
        }
      }
    });
    ev.on("groups.upsert", (newGroups) => {
      for (const group of newGroups) {
        groupMetadata[group.id] = group;
      }
    });
  };
  const toJSON = () => ({
    chats,
    contacts,
    messages,
    labels,
    labelAssociations
  });
  const fromJSON = (json) => {
    chats.upsert(...json.chats);
    labelAssociations.upsert(...json.labelAssociations || []);
    contactsUpsert(Object.values(json.contacts));
    labelsUpsert(Object.values(json.labels || {}));
    for (const jid in json.messages) {
      const list = assertMessageList(jid);
      for (const msg of json.messages[jid]) {
        list.upsert(msg, "append");
      }
    }
  };
  const writeToFile = (path) => {
    const data = JSON.stringify(toJSON(), BufferJSON_replacer);
    (0, import_fs.writeFileSync)(path, data);
  };
  const readFromFile = (path) => {
    if ((0, import_fs.existsSync)(path)) {
      logger?.debug?.({
        path
      }, "reading from file");
      const jsonStr = (0, import_fs.readFileSync)(path, {
        encoding: "utf-8"
      });
      const json = JSON.parse(jsonStr, BufferJSON_reviver);
      fromJSON(json);
    }
  };
  return {
    chats,
    contacts,
    messages,
    groupMetadata,
    state,
    presences,
    labels,
    labelAssociations,
    bind,
    loadMessages: async (jid, count, cursor) => {
      const list = assertMessageList((0, import_WABinary.jidNormalizedUser)(jid));
      const mode = !cursor || "before" in cursor ? "before" : "after";
      const cursorKey = cursor ? "before" in cursor ? cursor.before : cursor.after : void 0;
      const cursorValue = cursorKey ? list.get(cursorKey.id) : void 0;
      let messagesList;
      if (list && mode === "before" && (!cursorKey || cursorValue)) {
        if (cursorValue) {
          const msgIdx = list.array.findIndex((m) => m.key.id === cursorKey?.id);
          messagesList = list.array.slice(0, msgIdx);
        } else {
          messagesList = list.array;
        }
        return messagesList.slice(-count);
      }
      return [];
    },
    loadMessage: async (jid, id) => messages[(0, import_WABinary.jidNormalizedUser)(jid)]?.get(id),
    getMessage: (jid, id) => messages[(0, import_WABinary.jidNormalizedUser)(jid)]?.get(id),
    mostRecentMessage: async (jid) => {
      const message = messages[(0, import_WABinary.jidNormalizedUser)(jid)]?.array.slice(-1)[0];
      return message;
    },
    fetchImageUrl: async (jid, sock) => {
      const s = sock || socket;
      const contact = contacts[jid];
      if (!contact) {
        return s?.profilePictureUrl(jid);
      }
      if (typeof contact.imgUrl === "undefined") {
        contact.imgUrl = await s?.profilePictureUrl(jid);
      }
      return contact.imgUrl;
    },
    fetchGroupMetadata: async (jid, sock) => {
      const s = sock || socket;
      if (!groupMetadata[jid]) {
        const metadata = await s?.groupMetadata(jid);
        if (metadata) {
          groupMetadata[jid] = metadata;
        }
      }
      return groupMetadata[jid];
    },
    fetchMessageReceipts: async ({
      remoteJid,
      id
    }, sock) => {
      const s = sock || socket;
      const list = messages[(0, import_WABinary.jidNormalizedUser)(remoteJid)];
      const msg = list?.get(id);
      return msg?.userReceipt;
    },
    toJSON,
    fromJSON,
    writeToFile,
    readFromFile
  };
};
function BufferJSON_replacer(_key, value) {
  if (value?.type === "Buffer" && Array.isArray(value?.data)) {
    return value;
  }
  if (value instanceof Uint8Array || typeof Buffer !== "undefined" && Buffer.isBuffer(value)) {
    return {
      type: "Buffer",
      data: Buffer.from(value).toString("base64"),
      __enc: "base64"
    };
  }
  return value;
}
function BufferJSON_reviver(_key, value) {
  if (value?.type === "Buffer") {
    if (value.__enc === "base64" && typeof value.data === "string") {
      return Buffer.from(value.data, "base64");
    }
    if (Array.isArray(value.data)) {
      return Buffer.from(value.data);
    }
  }
  return value;
}
var make_in_memory_store_default = makeInMemoryStore;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  makeInMemoryStore
});
>>>>>>> origin/main
