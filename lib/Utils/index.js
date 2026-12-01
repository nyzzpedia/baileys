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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
__exportStar(require("./generics.js"), exports);
__exportStar(require("./decode-wa-message.js"), exports);
__exportStar(require("./messages.js"), exports);
__exportStar(require("./messages-media.js"), exports);
__exportStar(require("./validate-connection.js"), exports);
__exportStar(require("./crypto.js"), exports);
__exportStar(require("./signal.js"), exports);
__exportStar(require("./noise-handler.js"), exports);
__exportStar(require("./history.js"), exports);
__exportStar(require("./chat-utils.js"), exports);
__exportStar(require("./lt-hash.js"), exports);
__exportStar(require("./auth-utils.js"), exports);
__exportStar(require("./use-multi-file-auth-state.js"), exports);
__exportStar(require("./use-single-file-auth-state.js"), exports);
__exportStar(require("./use-sqlite-auth-state.js"), exports);
__exportStar(require("./auth-store.js"), exports);
__exportStar(require("./use-postgres-auth-state.js"), exports);
__exportStar(require("./use-mysql-auth-state.js"), exports);
__exportStar(require("./use-mongo-auth-state.js"), exports);
__exportStar(require("./use-redis-auth-state.js"), exports);
__exportStar(require("./link-preview.js"), exports);
__exportStar(require("./event-buffer.js"), exports);
__exportStar(require("./process-message.js"), exports);
__exportStar(require("./message-retry-manager.js"), exports);
__exportStar(require("./ttl-cache.js"), exports);
__exportStar(require("./browser-utils.js"), exports);
__exportStar(require("./companion-reg-client-utils.js"), exports);
__exportStar(require("./identity-change-handler.js"), exports);
__exportStar(require("./stanza-ack.js"), exports);
__exportStar(require("./useNekoDBAuth.js"), exports);
__exportStar(require("./modern-messages.js"), exports);
__exportStar(require("./sender-key-memory.js"), exports);
__exportStar(require("./group-metadata-cache.js"), exports);
__exportStar(require("./newsletter-status.js"), exports);
__exportStar(require("./voice-recognition.js"), exports);
__exportStar(require("./username.js"), exports);
__exportStar(require("./scheduled-message.js"), exports);
__exportStar(require("./status-stickers.js"), exports);
__exportStar(require("./link-preview-metadata.js"), exports);
__exportStar(require("./payment-messages.js"), exports);
__exportStar(require("./native-flow.js"), exports);
__exportStar(require("./html-app.js"), exports);
__exportStar(require("./html-multiplayer.js"), exports);
__exportStar(require("./optional-media.js"), exports);
=======
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var Utils_exports = {};
module.exports = __toCommonJS(Utils_exports);
__reExport(Utils_exports, require("./generics.js"), module.exports);
__reExport(Utils_exports, require("./decode-wa-message.js"), module.exports);
__reExport(Utils_exports, require("./messages.js"), module.exports);
__reExport(Utils_exports, require("./messages-media.js"), module.exports);
__reExport(Utils_exports, require("./validate-connection.js"), module.exports);
__reExport(Utils_exports, require("./crypto.js"), module.exports);
__reExport(Utils_exports, require("./signal.js"), module.exports);
__reExport(Utils_exports, require("./noise-handler.js"), module.exports);
__reExport(Utils_exports, require("./history.js"), module.exports);
__reExport(Utils_exports, require("./chat-utils.js"), module.exports);
__reExport(Utils_exports, require("./lt-hash.js"), module.exports);
__reExport(Utils_exports, require("./auth-utils.js"), module.exports);
__reExport(Utils_exports, require("./use-multi-file-auth-state.js"), module.exports);
__reExport(Utils_exports, require("./link-preview.js"), module.exports);
__reExport(Utils_exports, require("./event-buffer.js"), module.exports);
__reExport(Utils_exports, require("./process-message.js"), module.exports);
__reExport(Utils_exports, require("./message-retry-manager.js"), module.exports);
__reExport(Utils_exports, require("./browser-utils.js"), module.exports);
__reExport(Utils_exports, require("./companion-reg-client-utils.js"), module.exports);
__reExport(Utils_exports, require("./identity-change-handler.js"), module.exports);
__reExport(Utils_exports, require("./stanza-ack.js"), module.exports);
__reExport(Utils_exports, require("./baileys-event-stream.js"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./generics.js"),
  ...require("./decode-wa-message.js"),
  ...require("./messages.js"),
  ...require("./messages-media.js"),
  ...require("./validate-connection.js"),
  ...require("./crypto.js"),
  ...require("./signal.js"),
  ...require("./noise-handler.js"),
  ...require("./history.js"),
  ...require("./chat-utils.js"),
  ...require("./lt-hash.js"),
  ...require("./auth-utils.js"),
  ...require("./use-multi-file-auth-state.js"),
  ...require("./link-preview.js"),
  ...require("./event-buffer.js"),
  ...require("./process-message.js"),
  ...require("./message-retry-manager.js"),
  ...require("./browser-utils.js"),
  ...require("./companion-reg-client-utils.js"),
  ...require("./identity-change-handler.js"),
  ...require("./stanza-ack.js"),
  ...require("./baileys-event-stream.js")
});
>>>>>>> origin/main
