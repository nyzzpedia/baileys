"use strict";
<<<<<<< HEAD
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
=======

const fs = require("fs");
const path = require("path");

const packageJson = JSON.parse(
    fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8")
);

const VERSION = packageJson.version;
const PACKAGE_NAME = packageJson.name;

const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";
const GREEN_BRIGHT = "\x1b[92m";

function printBaileysBanner() {
    console.clear();

    console.log(BOLD + "\x1b[38;5;196m███╗   ██╗\x1b[38;5;208m██╗   ██╗\x1b[38;5;226m███████╗\x1b[38;5;46m███████╗\x1b[0m");
    console.log(BOLD + "\x1b[38;5;196m████╗  ██║\x1b[38;5;208m╚██╗ ██╔╝\x1b[38;5;226m╚══███╔╝\x1b[38;5;46m╚══███╔╝\x1b[0m");
    console.log(BOLD + "\x1b[38;5;196m██╔██╗ ██║\x1b[38;5;208m ╚████╔╝ \x1b[38;5;226m  ███╔╝ \x1b[38;5;46m  ███╔╝ \x1b[0m");
    console.log(BOLD + "\x1b[38;5;196m██║╚██╗██║\x1b[38;5;208m  ╚██╔╝  \x1b[38;5;226m ███╔╝  \x1b[38;5;46m ███╔╝  \x1b[0m");
    console.log(BOLD + "\x1b[38;5;196m██║ ╚████║\x1b[38;5;208m   ██║   \x1b[38;5;226m███████╗\x1b[38;5;46m███████╗\x1b[0m");
    console.log(BOLD + "\x1b[38;5;196m╚═╝  ╚═══╝\x1b[38;5;208m   ╚═╝   \x1b[38;5;226m╚══════╝\x1b[38;5;46m╚══════╝\x1b[0m");

    console.log();

    console.log(BOLD + "\x1b[38;5;33m██████╗ \x1b[38;5;54m███████╗\x1b[38;5;129m██████╗ \x1b[38;5;196m██╗\x1b[38;5;208m █████╗ \x1b[0m");
    console.log(BOLD + "\x1b[38;5;33m██╔══██╗\x1b[38;5;54m██╔════╝\x1b[38;5;129m██╔══██╗\x1b[38;5;196m██║\x1b[38;5;208m██╔══██╗\x1b[0m");
    console.log(BOLD + "\x1b[38;5;33m██████╔╝\x1b[38;5;54m█████╗  \x1b[38;5;129m██║  ██║\x1b[38;5;196m██║\x1b[38;5;208m███████║\x1b[0m");
    console.log(BOLD + "\x1b[38;5;33m██╔═══╝ \x1b[38;5;54m██╔══╝  \x1b[38;5;129m██║  ██║\x1b[38;5;196m██║\x1b[38;5;208m██╔══██║\x1b[0m");
    console.log(BOLD + "\x1b[38;5;33m██║     \x1b[38;5;54m███████╗\x1b[38;5;129m██████╔╝\x1b[38;5;196m██║\x1b[38;5;208m██║  ██║\x1b[0m");
    console.log(BOLD + "\x1b[38;5;33m╚═╝     \x1b[38;5;54m╚══════╝\x1b[38;5;129m╚═════╝ \x1b[38;5;196m╚═╝\x1b[38;5;208m╚═╝  ╚═╝\x1b[0m");

    console.log();
    console.log(BOLD + GREEN_BRIGHT + "  🚀 Nyzzpedia WhatsApp Engine" + RESET);
    console.log(
        BOLD + GREEN_BRIGHT + `  📦 v${VERSION} — ${PACKAGE_NAME}` + RESET
    );
    console.log();
}

printBaileysBanner();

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
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var index_exports = {};
__export(index_exports, {
  default: () => index_default,
  makeWASocket: () => import_Socket.default
});
module.exports = __toCommonJS(index_exports);
var import_Socket = __toESM(require("./Socket/index.js"));
__reExport(index_exports, require("../WAProto/index.js"), module.exports);
__reExport(index_exports, require("./Utils/index.js"), module.exports);
__reExport(index_exports, require("./Types/index.js"), module.exports);
__reExport(index_exports, require("./Defaults/index.js"), module.exports);
__reExport(index_exports, require("./WABinary/index.js"), module.exports);
__reExport(index_exports, require("./WAM/index.js"), module.exports);
__reExport(index_exports, require("./WAUSync/index.js"), module.exports);
__reExport(index_exports, require("./Store/index.js"), module.exports);
var index_default = import_Socket.default;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  makeWASocket,
  ...require("../WAProto/index.js"),
  ...require("./Utils/index.js"),
  ...require("./Types/index.js"),
  ...require("./Defaults/index.js"),
  ...require("./WABinary/index.js"),
  ...require("./WAM/index.js"),
  ...require("./WAUSync/index.js"),
  ...require("./Store/index.js")
});
>>>>>>> origin/main
