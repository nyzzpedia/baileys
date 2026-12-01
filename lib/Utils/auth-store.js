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
exports.makeAuthStateFromStore = exports.loadOptionalModule = exports.decodeAuthValue = exports.encodeAuthValue = exports.CREDS_KEY = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const index_js_1 = require("../../WAProto/index.js");
const auth_utils_js_1 = require("./auth-utils.js");
const generics_js_1 = require("./generics.js");
exports.CREDS_KEY = 'creds';
const encodeAuthValue = (value) => JSON.stringify(value, generics_js_1.BufferJSON.replacer);
exports.encodeAuthValue = encodeAuthValue;
const decodeAuthValue = (type, raw) => {
    if (raw === null || raw === undefined) {
        return null;
    }
    const value = typeof raw === 'string' ? JSON.parse(raw, generics_js_1.BufferJSON.reviver) : raw;
    if (type === 'app-state-sync-key' && value) {
        return index_js_1.proto.Message.AppStateSyncKeyData.fromObject(value);
    }
    return value;
};
exports.decodeAuthValue = decodeAuthValue;
const loadOptionalModule = async (name, usedBy) => {
    try {
        const mod = await import(name);
        return mod.default ?? mod;
    }
    catch (err) {
        const helpful = new Error(`\`${name}\` is required for \`${usedBy}\`. Install it as a peer dependency: \`npm install ${name}\`.`);
        helpful.cause = err;
        throw helpful;
    }
};
exports.loadOptionalModule = loadOptionalModule;
const makeAuthStateFromStore = async (store) => {
    const stored = await store.read(exports.CREDS_KEY, exports.CREDS_KEY);
    const creds = (0, exports.decodeAuthValue)(exports.CREDS_KEY, stored) ?? (0, auth_utils_js_1.initAuthCreds)();
    const state = {
        creds,
        keys: {
            get: async (type, ids) => {
                const data = {};
                const rows = await store.readMany(type, ids);
                for (const id of ids) {
                    const value = (0, exports.decodeAuthValue)(type, rows[id]);
                    if (value) {
                        data[id] = value;
                    }
                }
                return data;
            },
            set: async (data) => {
                const writes = [];
                const removals = [];
                for (const type in data) {
                    for (const id in data[type]) {
                        const value = data[type][id];
                        if (value) {
                            writes.push({ type, id, value: (0, exports.encodeAuthValue)(value) });
                        }
                        else {
                            removals.push({ type, id });
                        }
                    }
                }
                if (writes.length || removals.length) {
                    await store.apply(writes, removals);
                }
            }
        }
    };
    return {
        state,
        saveCreds: async () => {
            await store.write(exports.CREDS_KEY, exports.CREDS_KEY, (0, exports.encodeAuthValue)(creds));
        },
        clearAuth: async () => {
            await store.clear();
        },
        close: async () => {
            await store.close?.();
        }
    };
};
exports.makeAuthStateFromStore = makeAuthStateFromStore;
