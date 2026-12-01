<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SPAM_FLOWS = exports.ALL_WA_PATCH_NAMES = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
exports.ALL_WA_PATCH_NAMES = [
    'critical_block',
    'critical_unblock_low',
    'regular_high',
    'regular_low',
    'regular'
];
exports.SPAM_FLOWS = Object.freeze({
    Block: 'block_dialog',
    OverflowMenuBlock: 'overflow_menu_block',
    OverflowMenuReport: 'overflow_menu_report',
    MediaViewer: 'media_viewer',
    MessageMenu: 'message_menu',
    CommunityHome: 'community_home',
    AccountInfoReport: 'account_info_report',
    GroupInfoReport: 'group_info_report',
    GroupSpamBannerReport: 'group_spam_banner_report',
    OneToOneChatSpamBannerReport: '1_1_spam_banner_report',
    BizSpamBannerBlock: 'biz_spam_banner_block',
    ChatListBlock: 'chat_list_block',
    NotificationBlock: 'notification_block',
    StatusPostReport: 'status_post_report',
    NewsletterInfoReport: 'newsletter_info_report'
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
var Chat_exports = {};
__export(Chat_exports, {
  ALL_WA_PATCH_NAMES: () => ALL_WA_PATCH_NAMES
});
module.exports = __toCommonJS(Chat_exports);
const ALL_WA_PATCH_NAMES = [
  "critical_block",
  "critical_unblock_low",
  "regular_high",
  "regular_low",
  "regular"
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ALL_WA_PATCH_NAMES
>>>>>>> origin/main
});
