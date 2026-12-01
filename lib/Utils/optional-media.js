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
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasOptionalMedia = exports.loadFfmpeg = exports.loadSharp = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const cache = new Map();
const MESSAGES = {
    sharp: 'sharp is an optional dependency. Install it with: npm i sharp',
    'fluent-ffmpeg': 'fluent-ffmpeg is an optional dependency. Install it with: npm i fluent-ffmpeg'
};
const isMissingModule = (error, name) => {
    const code = error?.code;
    if (code !== 'ERR_MODULE_NOT_FOUND' && code !== 'MODULE_NOT_FOUND') {
        return false;
    }
    const message = String(error?.message ?? '');
    return message.includes(`'${name}'`) || message.includes(`"${name}"`);
};
const loadOptional = (name) => {
    if (!cache.has(name)) {
        cache.set(name, import(name).then(loaded => loaded?.default ?? loaded, error => {
            cache.delete(name);
            if (isMissingModule(error, name)) {
                throw new Error(MESSAGES[name] ?? `${name} is an optional dependency. Install it with: npm i ${name}`);
            }
            throw error;
        }));
    }
    return cache.get(name);
};
const loadSharp = () => loadOptional('sharp');
exports.loadSharp = loadSharp;
const loadFfmpeg = () => loadOptional('fluent-ffmpeg');
exports.loadFfmpeg = loadFfmpeg;
const hasOptionalMedia = async (name) => {
    try {
        await loadOptional(name);
        return true;
    }
    catch {
        return false;
    }
};
exports.hasOptionalMedia = hasOptionalMedia;
