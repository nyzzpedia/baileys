"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LT_HASH_ANTI_TAMPERING = void 0;
/* Local LT-Hash implementation (replaces an external bridge package). */
const crypto_js_1 = require("./crypto.js");
const HASH_LEN = 128;
class LTHash {
    constructor(salt) {
        this.salt = salt;
    }
    _expand(item) {
        return (0, crypto_js_1.hkdf)(Buffer.from(item), HASH_LEN, { info: this.salt });
    }
    _apply(base, items, fn) {
        let cur = new Uint8Array(base);
        for (const item of items) {
            const other = this._expand(item);
            const a = new DataView(cur.buffer, cur.byteOffset, cur.byteLength);
            const b = new DataView(other.buffer, other.byteOffset, other.byteLength);
            const out = new Uint8Array(cur.byteLength);
            const o = new DataView(out.buffer);
            for (let i = 0; i < cur.byteLength; i += 2)
                o.setUint16(i, fn(a.getUint16(i, true), b.getUint16(i, true)), true);
            cur = out;
        }
        return cur;
    }
    add(base, items) {
        return this._apply(base, items, (x, y) => x + y);
    }
    subtract(base, items) {
        return this._apply(base, items, (x, y) => x - y);
    }
    subtractThenAdd(base, subtractItems, addItems) {
        return this.add(this.subtract(base, subtractItems), addItems);
    }
}
exports.LT_HASH_ANTI_TAMPERING = new LTHash('WhatsApp Patch Integrity');
