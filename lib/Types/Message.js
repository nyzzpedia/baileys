<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WAMessageAddressingMode = exports.WAMessageStatus = exports.WAMessageStubType = exports.ProtocolType = exports.StatusNotificationType = exports.StatusFont = exports.ListType = exports.CarouselCardType = exports.ButtonType = exports.ButtonHeaderType = exports.AssociationType = exports.WAProto = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const index_js_1 = require("../../WAProto/index.js");
Object.defineProperty(exports, "WAProto", { enumerable: true, get: function () { return index_js_1.proto; } });
exports.AssociationType = index_js_1.proto.MessageAssociation.AssociationType;
exports.ButtonHeaderType = index_js_1.proto.Message.ButtonsMessage.HeaderType;
exports.ButtonType = index_js_1.proto.Message.ButtonsMessage.Button.Type;
exports.CarouselCardType = index_js_1.proto.Message.InteractiveMessage.CarouselMessage.CarouselCardType;
exports.ListType = index_js_1.proto.Message.ListMessage.ListType;
exports.StatusFont = index_js_1.proto.Message.ExtendedTextMessage.FontType;
exports.StatusNotificationType = Object.freeze({
    ...index_js_1.proto.Message.StatusNotificationMessage.StatusNotificationType,
    STATUS_GROUP_STATUS_REPLY: 4
});
exports.ProtocolType = index_js_1.proto.Message.ProtocolMessage.Type;
exports.WAMessageStubType = index_js_1.proto.WebMessageInfo.StubType;
exports.WAMessageStatus = index_js_1.proto.WebMessageInfo.Status;
(function (WAMessageAddressingMode) {
    WAMessageAddressingMode["PN"] = "pn";
    WAMessageAddressingMode["LID"] = "lid";
})(exports.WAMessageAddressingMode || (exports.WAMessageAddressingMode = {}));
=======
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var Message_exports = {};
__export(Message_exports, {
  WAMessageAddressingMode: () => WAMessageAddressingMode,
  WAMessageStatus: () => WAMessageStatus,
  WAMessageStubType: () => WAMessageStubType,
  WAProto: () => import_WAProto.proto
});
module.exports = __toCommonJS(Message_exports);
var import_WAProto = require("../../WAProto/index.js");
const WAMessageStubType = import_WAProto.proto.WebMessageInfo.StubType;
const WAMessageStatus = import_WAProto.proto.WebMessageInfo.Status;
var WAMessageAddressingMode;
(function(WAMessageAddressingMode2) {
  WAMessageAddressingMode2["PN"] = "pn";
  WAMessageAddressingMode2["LID"] = "lid";
})(WAMessageAddressingMode || (WAMessageAddressingMode = {}));
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  WAMessageAddressingMode,
  WAMessageStatus,
  WAMessageStubType,
  WAProto
});
>>>>>>> origin/main
