"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.USyncUsernameProtocol = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const index_js_1 = require("../../WABinary/index.js");
class USyncUsernameProtocol {
    constructor() {
        this.name = 'username';
    }
    getQueryElement() {
        return {
            tag: 'username',
            attrs: {}
        };
    }
    getUserElement(user) {
        void user;
        return null;
    }
    parser(node) {
        if (node.tag === 'username') {
            (0, index_js_1.assertNodeErrorFree)(node);
            return typeof node.content === 'string' ? node.content : null;
        }
        return null;
    }
}
exports.USyncUsernameProtocol = USyncUsernameProtocol;
