<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewChatMessageCappingOTEStatusType = exports.NewChatMessageCappingMVStatusType = exports.NewChatMessageCappingStatusType = exports.ReachoutTimelockEnforcementType = exports.SyncState = void 0;
(function (SyncState) {
    SyncState[SyncState["Connecting"] = 0] = "Connecting";
    SyncState[SyncState["AwaitingInitialSync"] = 1] = "AwaitingInitialSync";
    SyncState[SyncState["Syncing"] = 2] = "Syncing";
    SyncState[SyncState["Online"] = 3] = "Online";
})(exports.SyncState || (exports.SyncState = {}));
(function (ReachoutTimelockEnforcementType) {
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_ALCOHOL"] = "BIZ_COMMERCE_VIOLATION_ALCOHOL";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_ADULT"] = "BIZ_COMMERCE_VIOLATION_ADULT";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_ANIMALS"] = "BIZ_COMMERCE_VIOLATION_ANIMALS";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_BODY_PARTS_FLUIDS"] = "BIZ_COMMERCE_VIOLATION_BODY_PARTS_FLUIDS";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_DATING"] = "BIZ_COMMERCE_VIOLATION_DATING";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_DIGITAL_SERVICES_PRODUCTS"] = "BIZ_COMMERCE_VIOLATION_DIGITAL_SERVICES_PRODUCTS";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_DRUGS"] = "BIZ_COMMERCE_VIOLATION_DRUGS";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_DRUGS_ONLY_OTC"] = "BIZ_COMMERCE_VIOLATION_DRUGS_ONLY_OTC";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_GAMBLING"] = "BIZ_COMMERCE_VIOLATION_GAMBLING";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_HEALTHCARE"] = "BIZ_COMMERCE_VIOLATION_HEALTHCARE";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_REAL_FAKE_CURRENCY"] = "BIZ_COMMERCE_VIOLATION_REAL_FAKE_CURRENCY";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_SUPPLEMENTS"] = "BIZ_COMMERCE_VIOLATION_SUPPLEMENTS";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_TOBACCO"] = "BIZ_COMMERCE_VIOLATION_TOBACCO";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT"] = "BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT";
    ReachoutTimelockEnforcementType["BIZ_COMMERCE_VIOLATION_WEAPONS"] = "BIZ_COMMERCE_VIOLATION_WEAPONS";
    ReachoutTimelockEnforcementType["BIZ_QUALITY"] = "BIZ_QUALITY";
    ReachoutTimelockEnforcementType["DEFAULT"] = "DEFAULT";
    ReachoutTimelockEnforcementType["WEB_COMPANION_ONLY"] = "WEB_COMPANION_ONLY";
})(exports.ReachoutTimelockEnforcementType || (exports.ReachoutTimelockEnforcementType = {}));
(function (NewChatMessageCappingStatusType) {
    NewChatMessageCappingStatusType["NONE"] = "NONE";
    NewChatMessageCappingStatusType["FIRST_WARNING"] = "FIRST_WARNING";
    NewChatMessageCappingStatusType["SECOND_WARNING"] = "SECOND_WARNING";
    NewChatMessageCappingStatusType["CAPPED"] = "CAPPED";
})(exports.NewChatMessageCappingStatusType || (exports.NewChatMessageCappingStatusType = {}));
(function (NewChatMessageCappingMVStatusType) {
    NewChatMessageCappingMVStatusType["NOT_ELIGIBLE"] = "NOT_ELIGIBLE";
    NewChatMessageCappingMVStatusType["NOT_ACTIVE"] = "NOT_ACTIVE";
    NewChatMessageCappingMVStatusType["ACTIVE"] = "ACTIVE";
    NewChatMessageCappingMVStatusType["ACTIVE_UPGRADE_AVAILABLE"] = "ACTIVE_UPGRADE_AVAILABLE";
})(exports.NewChatMessageCappingMVStatusType || (exports.NewChatMessageCappingMVStatusType = {}));
(function (NewChatMessageCappingOTEStatusType) {
    NewChatMessageCappingOTEStatusType["NOT_ELIGIBLE"] = "NOT_ELIGIBLE";
    NewChatMessageCappingOTEStatusType["ELIGIBLE"] = "ELIGIBLE";
    NewChatMessageCappingOTEStatusType["ACTIVE_IN_CURRENT_CYCLE"] = "ACTIVE_IN_CURRENT_CYCLE";
    NewChatMessageCappingOTEStatusType["EXHAUSTED"] = "EXHAUSTED";
})(exports.NewChatMessageCappingOTEStatusType || (exports.NewChatMessageCappingOTEStatusType = {}));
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
var State_exports = {};
__export(State_exports, {
  NewChatMessageCappingMVStatusType: () => NewChatMessageCappingMVStatusType,
  NewChatMessageCappingOTEStatusType: () => NewChatMessageCappingOTEStatusType,
  NewChatMessageCappingStatusType: () => NewChatMessageCappingStatusType,
  ReachoutTimelockEnforcementType: () => ReachoutTimelockEnforcementType,
  SyncState: () => SyncState
});
module.exports = __toCommonJS(State_exports);
var import_boom = require("@hapi/boom");
var SyncState;
(function(SyncState2) {
  SyncState2[SyncState2["Connecting"] = 0] = "Connecting";
  SyncState2[SyncState2["AwaitingInitialSync"] = 1] = "AwaitingInitialSync";
  SyncState2[SyncState2["Syncing"] = 2] = "Syncing";
  SyncState2[SyncState2["Online"] = 3] = "Online";
})(SyncState || (SyncState = {}));
var ReachoutTimelockEnforcementType;
(function(ReachoutTimelockEnforcementType2) {
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_ALCOHOL"] = "BIZ_COMMERCE_VIOLATION_ALCOHOL";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_ADULT"] = "BIZ_COMMERCE_VIOLATION_ADULT";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_ANIMALS"] = "BIZ_COMMERCE_VIOLATION_ANIMALS";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_BODY_PARTS_FLUIDS"] = "BIZ_COMMERCE_VIOLATION_BODY_PARTS_FLUIDS";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_DATING"] = "BIZ_COMMERCE_VIOLATION_DATING";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_DIGITAL_SERVICES_PRODUCTS"] = "BIZ_COMMERCE_VIOLATION_DIGITAL_SERVICES_PRODUCTS";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_DRUGS"] = "BIZ_COMMERCE_VIOLATION_DRUGS";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_DRUGS_ONLY_OTC"] = "BIZ_COMMERCE_VIOLATION_DRUGS_ONLY_OTC";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_GAMBLING"] = "BIZ_COMMERCE_VIOLATION_GAMBLING";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_HEALTHCARE"] = "BIZ_COMMERCE_VIOLATION_HEALTHCARE";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_REAL_FAKE_CURRENCY"] = "BIZ_COMMERCE_VIOLATION_REAL_FAKE_CURRENCY";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_SUPPLEMENTS"] = "BIZ_COMMERCE_VIOLATION_SUPPLEMENTS";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_TOBACCO"] = "BIZ_COMMERCE_VIOLATION_TOBACCO";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT"] = "BIZ_COMMERCE_VIOLATION_VIOLENT_CONTENT";
  ReachoutTimelockEnforcementType2["BIZ_COMMERCE_VIOLATION_WEAPONS"] = "BIZ_COMMERCE_VIOLATION_WEAPONS";
  ReachoutTimelockEnforcementType2["BIZ_QUALITY"] = "BIZ_QUALITY";
  ReachoutTimelockEnforcementType2["DEFAULT"] = "DEFAULT";
  ReachoutTimelockEnforcementType2["WEB_COMPANION_ONLY"] = "WEB_COMPANION_ONLY";
})(ReachoutTimelockEnforcementType || (ReachoutTimelockEnforcementType = {}));
var NewChatMessageCappingStatusType;
(function(NewChatMessageCappingStatusType2) {
  NewChatMessageCappingStatusType2["NONE"] = "NONE";
  NewChatMessageCappingStatusType2["FIRST_WARNING"] = "FIRST_WARNING";
  NewChatMessageCappingStatusType2["SECOND_WARNING"] = "SECOND_WARNING";
  NewChatMessageCappingStatusType2["CAPPED"] = "CAPPED";
})(NewChatMessageCappingStatusType || (NewChatMessageCappingStatusType = {}));
var NewChatMessageCappingMVStatusType;
(function(NewChatMessageCappingMVStatusType2) {
  NewChatMessageCappingMVStatusType2["NOT_ELIGIBLE"] = "NOT_ELIGIBLE";
  NewChatMessageCappingMVStatusType2["NOT_ACTIVE"] = "NOT_ACTIVE";
  NewChatMessageCappingMVStatusType2["ACTIVE"] = "ACTIVE";
  NewChatMessageCappingMVStatusType2["ACTIVE_UPGRADE_AVAILABLE"] = "ACTIVE_UPGRADE_AVAILABLE";
})(NewChatMessageCappingMVStatusType || (NewChatMessageCappingMVStatusType = {}));
var NewChatMessageCappingOTEStatusType;
(function(NewChatMessageCappingOTEStatusType2) {
  NewChatMessageCappingOTEStatusType2["NOT_ELIGIBLE"] = "NOT_ELIGIBLE";
  NewChatMessageCappingOTEStatusType2["ELIGIBLE"] = "ELIGIBLE";
  NewChatMessageCappingOTEStatusType2["ACTIVE_IN_CURRENT_CYCLE"] = "ACTIVE_IN_CURRENT_CYCLE";
  NewChatMessageCappingOTEStatusType2["EXHAUSTED"] = "EXHAUSTED";
})(NewChatMessageCappingOTEStatusType || (NewChatMessageCappingOTEStatusType = {}));
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  NewChatMessageCappingMVStatusType,
  NewChatMessageCappingOTEStatusType,
  NewChatMessageCappingStatusType,
  ReachoutTimelockEnforcementType,
  SyncState
});
>>>>>>> origin/main
