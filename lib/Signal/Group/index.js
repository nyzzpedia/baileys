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
exports.keyhelper = exports.CiphertextMessage = exports.SenderChainKey = exports.SenderMessageKey = exports.SenderKeyMessage = exports.SenderKeyState = exports.GroupCipher = exports.SenderKeyName = exports.SenderKeyRecord = exports.SenderKeyDistributionMessage = exports.GroupSessionBuilder = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
var group_session_builder_js_1 = require("./group-session-builder.js");
Object.defineProperty(exports, "GroupSessionBuilder", { enumerable: true, get: function () { return group_session_builder_js_1.GroupSessionBuilder; } });
var sender_key_distribution_message_js_1 = require("./sender-key-distribution-message.js");
Object.defineProperty(exports, "SenderKeyDistributionMessage", { enumerable: true, get: function () { return sender_key_distribution_message_js_1.SenderKeyDistributionMessage; } });
var sender_key_record_js_1 = require("./sender-key-record.js");
Object.defineProperty(exports, "SenderKeyRecord", { enumerable: true, get: function () { return sender_key_record_js_1.SenderKeyRecord; } });
var sender_key_name_js_1 = require("./sender-key-name.js");
Object.defineProperty(exports, "SenderKeyName", { enumerable: true, get: function () { return sender_key_name_js_1.SenderKeyName; } });
var group_cipher_js_1 = require("./group_cipher.js");
Object.defineProperty(exports, "GroupCipher", { enumerable: true, get: function () { return group_cipher_js_1.GroupCipher; } });
var sender_key_state_js_1 = require("./sender-key-state.js");
Object.defineProperty(exports, "SenderKeyState", { enumerable: true, get: function () { return sender_key_state_js_1.SenderKeyState; } });
var sender_key_message_js_1 = require("./sender-key-message.js");
Object.defineProperty(exports, "SenderKeyMessage", { enumerable: true, get: function () { return sender_key_message_js_1.SenderKeyMessage; } });
var sender_message_key_js_1 = require("./sender-message-key.js");
Object.defineProperty(exports, "SenderMessageKey", { enumerable: true, get: function () { return sender_message_key_js_1.SenderMessageKey; } });
var sender_chain_key_js_1 = require("./sender-chain-key.js");
Object.defineProperty(exports, "SenderChainKey", { enumerable: true, get: function () { return sender_chain_key_js_1.SenderChainKey; } });
var ciphertext_message_js_1 = require("./ciphertext-message.js");
Object.defineProperty(exports, "CiphertextMessage", { enumerable: true, get: function () { return ciphertext_message_js_1.CiphertextMessage; } });
exports.keyhelper = __importStar(require("./keyhelper.js"));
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
var Group_exports = {};
__export(Group_exports, {
  CiphertextMessage: () => import_ciphertext_message.CiphertextMessage,
  GroupCipher: () => import_group_cipher.GroupCipher,
  GroupSessionBuilder: () => import_group_session_builder.GroupSessionBuilder,
  SenderChainKey: () => import_sender_chain_key.SenderChainKey,
  SenderKeyDistributionMessage: () => import_sender_key_distribution_message.SenderKeyDistributionMessage,
  SenderKeyMessage: () => import_sender_key_message.SenderKeyMessage,
  SenderKeyName: () => import_sender_key_name.SenderKeyName,
  SenderKeyRecord: () => import_sender_key_record.SenderKeyRecord,
  SenderKeyState: () => import_sender_key_state.SenderKeyState,
  SenderMessageKey: () => import_sender_message_key.SenderMessageKey,
  keyhelper: () => keyhelper
});
module.exports = __toCommonJS(Group_exports);
var import_group_session_builder = require("./group-session-builder.js");
var import_sender_key_distribution_message = require("./sender-key-distribution-message.js");
var import_sender_key_record = require("./sender-key-record.js");
var import_sender_key_name = require("./sender-key-name.js");
var import_group_cipher = require("./group_cipher.js");
var import_sender_key_state = require("./sender-key-state.js");
var import_sender_key_message = require("./sender-key-message.js");
var import_sender_message_key = require("./sender-message-key.js");
var import_sender_chain_key = require("./sender-chain-key.js");
var import_ciphertext_message = require("./ciphertext-message.js");
var keyhelper = __toESM(require("./keyhelper.js"));
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CiphertextMessage,
  GroupCipher,
  GroupSessionBuilder,
  SenderChainKey,
  SenderKeyDistributionMessage,
  SenderKeyMessage,
  SenderKeyName,
  SenderKeyRecord,
  SenderKeyState,
  SenderMessageKey,
  keyhelper
});
>>>>>>> origin/main
