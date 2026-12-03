"use strict";
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
Object.defineProperty(exports, "__esModule", { value: true });
exports.describeUnusableGroupMetadata = exports.isUsableGroupMetadata = exports.GROUP_ADDRESSING_MODES = void 0;
exports.GROUP_ADDRESSING_MODES = Object.freeze(['pn', 'lid']);
const isUsableGroupMetadata = metadata => {
    if (!metadata || typeof metadata !== 'object') {
        return false;
    }
    if (!Array.isArray(metadata.participants)) {
        return false;
    }
    return exports.GROUP_ADDRESSING_MODES.includes(metadata.addressingMode);
};
exports.isUsableGroupMetadata = isUsableGroupMetadata;
const describeUnusableGroupMetadata = metadata => {
    if (!metadata || typeof metadata !== 'object') {
        return 'nothing cached';
    }
    if (!Array.isArray(metadata.participants)) {
        return 'no participants';
    }
    if (metadata.addressingMode === undefined || metadata.addressingMode === null) {
        return 'no addressingMode';
    }
    return `addressingMode ${JSON.stringify(metadata.addressingMode)} is not pn or lid`;
};
exports.describeUnusableGroupMetadata = describeUnusableGroupMetadata;
