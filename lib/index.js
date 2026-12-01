"use strict";
/* Elaina Baileys & Rubby Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeWASocket = exports.Nyzz = exports.MB = exports.Rubby = exports.proto = void 0;
const index_js_1 = __importDefault(require("./Socket/index.js"));
exports.makeWASocket = index_js_1.default;
const index_js_2 = require("./MessageBuilder/index.js");
const messageBuilderExtras = __importStar(require("./MessageBuilder/extras.js"));
const metaAiSections = __importStar(require("./MessageBuilder/metaai.js"));
const botSignature = __importStar(require("./MessageBuilder/bot-signature.js"));
const nativeFlow = __importStar(require("./Utils/native-flow.js"));
const messages_js_1 = require("./Utils/messages.js");
__exportStar(require("../WAProto/index.js"), exports);
var index_js_3 = require("../WAProto/index.js");
Object.defineProperty(exports, "proto", { enumerable: true, get: function () { return index_js_3.proto; } });
__exportStar(require("./Utils/index.js"), exports);
__exportStar(require("./Types/index.js"), exports);
__exportStar(require("./Store/index.js"), exports);
__exportStar(require("./Defaults/index.js"), exports);
__exportStar(require("./WABinary/index.js"), exports);
__exportStar(require("./WAM/index.js"), exports);
__exportStar(require("./WAUSync/index.js"), exports);
__exportStar(require("./MessageBuilder/index.js"), exports);
__exportStar(require("./MessageBuilder/extras.js"), exports);
__exportStar(require("./MessageBuilder/metaai.js"), exports);
__exportStar(require("./MessageBuilder/bot-signature.js"), exports);
__exportStar(require("./Voip/index.js"), exports);
const builderMembers = [
    ...Object.entries(messageBuilderExtras),
    ...Object.entries(metaAiSections),
    ...Object.entries(botSignature),
    ...Object.entries(nativeFlow),
    ['nativeFlowButtonsViolateConstraints', messages_js_1.nativeFlowButtonsViolateConstraints]
].filter(([name]) => name !== 'default');
for (const builder of [index_js_2.Button, index_js_2.ButtonV2, index_js_2.Carousel, index_js_2.AIRich, index_js_2.Toolkit]) {
    for (const [name, member] of builderMembers) {
        if (!(name in builder)) {
            Object.defineProperty(builder, name, { value: member, enumerable: true, configurable: true });
        }
    }
}
for (const [name, member] of builderMembers) {
    if (!(name in index_js_2.MessageBuilder)) {
        index_js_2.MessageBuilder[name] = member;
    }
}
Object.freeze(index_js_2.MessageBuilder);
exports.Rubby = index_js_2.MessageBuilder;
exports.MB = index_js_2.MessageBuilder;
exports.Nyzz = index_js_2.MessageBuilder;
exports.default = index_js_1.default;
if (!globalThis.__nyzzBannerShown) {
    globalThis.__nyzzBannerShown = true;
    try { console.log(`[@nyzzpedia/baileys] v${require('../package.json').version}`); } catch { }
}
