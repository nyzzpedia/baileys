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
