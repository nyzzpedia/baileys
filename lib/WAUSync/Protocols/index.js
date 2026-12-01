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
__exportStar(require("./USyncDeviceProtocol.js"), exports);
__exportStar(require("./USyncContactProtocol.js"), exports);
__exportStar(require("./USyncStatusProtocol.js"), exports);
__exportStar(require("./USyncDisappearingModeProtocol.js"), exports);
__exportStar(require("./USyncUsernameProtocol.js"), exports);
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
var Protocols_exports = {};
module.exports = __toCommonJS(Protocols_exports);
__reExport(Protocols_exports, require("./USyncDeviceProtocol.js"), module.exports);
__reExport(Protocols_exports, require("./USyncContactProtocol.js"), module.exports);
__reExport(Protocols_exports, require("./USyncStatusProtocol.js"), module.exports);
__reExport(Protocols_exports, require("./USyncDisappearingModeProtocol.js"), module.exports);
__reExport(Protocols_exports, require("./USyncUsernameProtocol.js"), module.exports);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ...require("./USyncDeviceProtocol.js"),
  ...require("./USyncContactProtocol.js"),
  ...require("./USyncStatusProtocol.js"),
  ...require("./USyncDisappearingModeProtocol.js"),
  ...require("./USyncUsernameProtocol.js")
});
>>>>>>> origin/main
