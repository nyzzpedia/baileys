"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useMultiFileAuthState = exports.countAuthFileLocks = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const async_mutex_1 = require("async-mutex");
const crypto_1 = require("crypto");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const index_js_1 = require("../../WAProto/index.js");
const auth_utils_js_1 = require("./auth-utils.js");
const generics_js_1 = require("./generics.js");
const fileLocks = new Map();
const withFileLock = async (path, work) => {
    let entry = fileLocks.get(path);
    if (!entry) {
        entry = { mutex: new async_mutex_1.Mutex(), waiting: 0 };
        fileLocks.set(path, entry);
    }
    entry.waiting++;
    const release = await entry.mutex.acquire();
    try {
        return await work();
    }
    finally {
        release();
        entry.waiting--;
        if (entry.waiting === 0) {
            fileLocks.delete(path);
        }
    }
};
const countAuthFileLocks = () => fileLocks.size;
exports.countAuthFileLocks = countAuthFileLocks;
const useMultiFileAuthState = async (folder) => {
    const writeData = async (data, file) => {
        const filePath = (0, path_1.join)(folder, fixFileName(file));
        const randomId = (0, crypto_1.randomBytes)(4).toString('hex');
        const tmpPath = `${filePath}.${process.pid}.${randomId}.tmp`;
        return withFileLock(filePath, async () => {
            try {
                await (0, promises_1.writeFile)(tmpPath, JSON.stringify(data, generics_js_1.BufferJSON.replacer));
                await (0, promises_1.rename)(tmpPath, filePath);
            }
            catch (err) {
                await (0, promises_1.unlink)(tmpPath).catch(() => { });
                throw err;
            }
        });
    };
    const readData = async (file) => {
        try {
            const filePath = (0, path_1.join)(folder, fixFileName(file));
            return await withFileLock(filePath, async () => {
                const data = await (0, promises_1.readFile)(filePath, { encoding: 'utf-8' });
                return JSON.parse(data, generics_js_1.BufferJSON.reviver);
            });
        }
        catch (error) {
            return null;
        }
    };
    const removeData = async (file) => {
        try {
            const filePath = (0, path_1.join)(folder, fixFileName(file));
            return await withFileLock(filePath, async () => {
                try {
                    await (0, promises_1.unlink)(filePath);
                }
                catch {
                }
            });
        }
        catch { }
    };
    const folderInfo = await (0, promises_1.stat)(folder).catch(() => { });
    if (folderInfo) {
        if (!folderInfo.isDirectory()) {
            throw new Error(`found something that is not a directory at ${folder}, either delete it or specify a different location`);
        }
    }
    else {
        await (0, promises_1.mkdir)(folder, { recursive: true });
    }
    const fixFileName = (file) => file?.replace(/\//g, '__')?.replace(/:/g, '-');
    const creds = (await readData('creds.json')) || (0, auth_utils_js_1.initAuthCreds)();
    return {
        state: {
            creds,
            keys: {
                get: async (type, ids) => {
                    const data = {};
                    await Promise.all(ids.map(async (id) => {
                        let value = await readData(`${type}-${id}.json`);
                        if (type === 'app-state-sync-key' && value) {
                            value = index_js_1.proto.Message.AppStateSyncKeyData.fromObject(value);
                        }
                        data[id] = value;
                    }));
                    return data;
                },
                set: async (data) => {
                    const tasks = [];
                    for (const category in data) {
                        for (const id in data[category]) {
                            const value = data[category][id];
                            const file = `${category}-${id}.json`;
                            tasks.push(value ? writeData(value, file) : removeData(file));
                        }
                    }
                    await Promise.all(tasks);
                }
            }
        },
        saveCreds: async () => {
            return writeData(creds, 'creds.json');
        }
    };
};
exports.useMultiFileAuthState = useMultiFileAuthState;
