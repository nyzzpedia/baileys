"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useNekoDBAuth = useNekoDBAuth;
const index_js_1 = require("../../WAProto/index.js");
const auth_utils_js_1 = require("./auth-utils.js");
const generics_js_1 = require("./generics.js");
async function useNekoDBAuth(db, collectionName = 'baileys_elaina_auth') {
    if (!db || typeof db.collection !== 'function') {
        throw new Error('useNekoDBAuth: argumen pertama harus instance NekoDB yang terkoneksi');
    }
    const col = db.collection(collectionName).helper();
    const writeData = async (data, key) => {
        const value = JSON.stringify(data, generics_js_1.BufferJSON.replacer);
        await col.upsert({ k: key }, {
            k: key,
            v: value
        });
    };
    const readData = async (key) => {
        try {
            const doc = await col.findOne({ k: key });
            if (!doc || doc.v == null) {
                return null;
            }
            return JSON.parse(doc.v, generics_js_1.BufferJSON.reviver);
        }
        catch {
            return null;
        }
    };
    const removeData = async (key) => {
        try {
            await col.deleteWhere({ k: key });
        }
        catch { }
    };
    const creds = (await readData('creds')) ||
        (0, auth_utils_js_1.initAuthCreds)();
    return {
        state: {
            creds,
            keys: {
                get: async (type, ids) => {
                    const data = {};
                    await Promise.all(ids.map(async (id) => {
                        let value = await readData(`${type}-${id}`);
                        if (type === 'app-state-sync-key' &&
                            value) {
                            value =
                                index_js_1.proto.Message.AppStateSyncKeyData.fromObject(value);
                        }
                        data[id] = value;
                    }));
                    return data;
                },
                set: async (data) => {
                    const tasks = [];
                    for (const category in data) {
                        const entries = data[category];
                        for (const id in entries) {
                            const value = entries[id];
                            const key = `${category}-${id}`;
                            tasks.push(value
                                ? writeData(value, key)
                                : removeData(key));
                        }
                    }
                    await Promise.all(tasks);
                }
            }
        },
        saveCreds: async () => {
            await writeData(creds, 'creds');
        },
        clearAuth: async () => {
            try {
                await db.deleteCollection(collectionName);
            }
            catch { }
        }
    };
}
