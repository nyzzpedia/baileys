<<<<<<< HEAD
"use strict";
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
Object.defineProperty(exports, "__esModule", { value: true });
exports.LabelAssociationType = void 0;
(function (LabelAssociationType) {
    LabelAssociationType["Chat"] = "label_jid";
    LabelAssociationType["Message"] = "label_message";
})(exports.LabelAssociationType || (exports.LabelAssociationType = {}));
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
var LabelAssociation_exports = {};
__export(LabelAssociation_exports, {
  LabelAssociationType: () => LabelAssociationType
});
module.exports = __toCommonJS(LabelAssociation_exports);
var LabelAssociationType;
(function(LabelAssociationType2) {
  LabelAssociationType2["Chat"] = "label_jid";
  LabelAssociationType2["Message"] = "label_message";
})(LabelAssociationType || (LabelAssociationType = {}));
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LabelAssociationType
});
>>>>>>> origin/main
