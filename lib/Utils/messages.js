<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shouldIncludeBizBinaryNode = exports.assertMediaContent = exports.downloadMediaMessage = exports.aggregateMessageKeysNotFromMe = exports.updateMessageWithEventResponse = exports.updateMessageWithPollUpdate = exports.updateMessageWithReaction = exports.updateMessageWithReceipt = exports.getDevice = exports.extractMessageContent = exports.normalizeMessageContent = exports.FUTURE_PROOF_MESSAGE_KEYS = exports.getContentType = exports.generateWAMessage = exports.generateWAMessageFromContent = exports.generateWAMessageContent = exports.hasValidCarouselHeader = exports.hasValidInteractiveHeader = exports.hasValidAlbumMedia = exports.hasOptionalProperty = exports.hasNonNullishProperty = exports.generateForwardMessageContent = exports.prepareDisappearingMessageSettingContent = exports.nativeFlowButtonsViolateConstraints = exports.prepareWAMessageMedia = exports.getPollOptionHash = exports.prepareLinkThumbnail = exports.generateLinkPreviewIfRequired = exports.extractUrlFromText = void 0;
exports.getAggregateVotesInPollMessage = getAggregateVotesInPollMessage;
exports.getAggregateResponsesInEventMessage = getAggregateResponsesInEventMessage;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const fflate_1 = require("fflate");
const fs_1 = require("fs");
const index_js_1 = require("../../WAProto/index.js");
const index_js_2 = require("../Defaults/index.js");
const index_js_3 = require("../Types/index.js");
const index_js_4 = require("../WABinary/index.js");
const crypto_js_1 = require("./crypto.js");
const generics_js_1 = require("./generics.js");
const messages_media_js_1 = require("./messages-media.js");
const reporting_utils_js_1 = require("./reporting-utils.js");
const status_stickers_js_1 = require("./status-stickers.js");
const link_preview_metadata_js_1 = require("./link-preview-metadata.js");
const payment_messages_js_1 = require("./payment-messages.js");
const native_flow_js_1 = require("./native-flow.js");
const trimEmptyValues = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined) {
            delete object[key];
        }
    }
    return object;
};
/**
 * externalAdReply wants the artwork inline as jpeg bytes, and a full cover is
 * far past what a thumbnail may weigh, so it is downscaled when an image
 * library is around and passed through untouched when none is.
 */
const songThumbnail = async (artwork, width, logger) => {
    const source = Buffer.isBuffer(artwork) ? artwork : await (0, messages_media_js_1.toBuffer)(await (0, messages_media_js_1.getStream)(artwork).then(({ stream }) => stream));
    try {
        const { buffer } = await (0, messages_media_js_1.extractImageThumb)(source, width);
        return buffer;
    }
    catch (error) {
        logger?.warn?.({ trace: error?.message }, 'could not downscale the song artwork, sending it whole');
        return source;
    }
};
const CONCURRENCY_LIMIT = 15;
const MIMETYPE_MAP = {
    image: 'image/jpeg',
    video: 'video/mp4',
    document: 'application/pdf',
    audio: 'audio/ogg; codecs=opus',
    sticker: 'image/webp',
    'product-catalog-image': 'image/jpeg'
};
const MessageTypeProto = {
    image: index_js_3.WAProto.Message.ImageMessage,
    video: index_js_3.WAProto.Message.VideoMessage,
    audio: index_js_3.WAProto.Message.AudioMessage,
    sticker: index_js_3.WAProto.Message.StickerMessage,
    document: index_js_3.WAProto.Message.DocumentMessage
};
const extractUrlFromText = (text) => text.match(index_js_2.URL_REGEX)?.[0];
exports.extractUrlFromText = extractUrlFromText;
const generateLinkPreviewIfRequired = async (text, getUrlInfo, logger) => {
    const url = (0, exports.extractUrlFromText)(text);
    if (!!getUrlInfo && url) {
        try {
            const urlInfo = await getUrlInfo(url);
            return urlInfo;
        }
        catch (error) {
            logger?.warn({ trace: error.stack }, 'url generation failed');
        }
    }
};
exports.generateLinkPreviewIfRequired = generateLinkPreviewIfRequired;
const prepareLinkThumbnail = async (image, options, { thumbnailWidth = 640, upload = true } = {}) => {
    if (upload && typeof options?.upload !== 'function') {
        throw new boom_1.Boom('a large link thumbnail has to be uploaded, so this needs an upload function', { statusCode: 400 });
    }
    const source = Buffer.isBuffer(image) ? image : await (0, messages_media_js_1.toBuffer)(await (0, messages_media_js_1.getStream)(image).then(({ stream }) => stream));
    let full;
    let width;
    let height;
    try {
        const probe = await (0, messages_media_js_1.extractImageThumb)(source, thumbnailWidth);
        const original = probe.original;
        width = Math.min(thumbnailWidth, original.width);
        height = Math.round(original.height * width / original.width);
        full = width === thumbnailWidth ? probe.buffer : (await (0, messages_media_js_1.extractImageThumb)(source, width)).buffer;
    }
    catch (error) {
        options.logger?.warn?.({ trace: error?.message }, 'no image library could measure the link thumbnail, so the card stays small');
        return { jpegThumbnail: source };
    }
    let jpegThumbnail;
    try {
        jpegThumbnail = (await (0, messages_media_js_1.extractImageThumb)(source, Math.min(192, width))).buffer;
    }
    catch {
        jpegThumbnail = full;
    }
    if (!upload) {
        return { jpegThumbnail };
    }
    const blob = await (0, messages_media_js_1.encryptedStream)(full, 'thumbnail-link', {
        logger: options.logger,
        opts: options.options
    });
    let result;
    try {
        result = await options.upload(blob.encFilePath, {
            fileEncSha256B64: blob.fileEncSha256.toString('base64'),
            mediaType: 'thumbnail-link',
            timeoutMs: options.mediaUploadTimeoutMs
        });
    }
    finally {
        fs_1.promises.unlink(blob.encFilePath).catch(() => options.logger?.warn?.('failed to remove tmp file'));
    }
    return {
        jpegThumbnail,
        highQualityThumbnail: {
            directPath: result.directPath,
            mediaKey: blob.mediaKey,
            mediaKeyTimestamp: (0, generics_js_1.unixTimestampSeconds)(),
            fileSha256: blob.fileSha256,
            fileEncSha256: blob.fileEncSha256,
            width,
            height
        }
    };
};
exports.prepareLinkThumbnail = prepareLinkThumbnail;
const eventSeconds = (value, name) => {
    if (value instanceof Date) {
        return Math.floor(value.getTime() / 1000);
    }
    const number = Number(value);
    if (!Number.isFinite(number)) {
        throw new boom_1.Boom(`event ${name} must be a Date or a unix timestamp`, { statusCode: 400 });
    }
    return Math.floor(number > 1e11 ? number / 1000 : number);
};
const assertColor = async (color) => {
    if (typeof color === 'number') {
        return color >= 0 ? color : 0xffffffff + color + 1;
    }
    let hex = color.trim().replace('#', '');
    if (hex.length <= 6) {
        hex = 'FF' + hex.padStart(6, '0');
    }
    return parseInt(hex, 16);
};
const getPollOptionHash = (optionName, fileSha256) => {
    const nameHash = (0, crypto_1.createHash)('sha256').update(String(optionName), 'utf-8').digest('hex');
    const fileHash = fileSha256 ? Buffer.from(fileSha256).toString('base64') : '';
    return (0, crypto_1.createHash)('sha256').update(nameHash + fileHash, 'utf-8').digest('hex');
};
exports.getPollOptionHash = getPollOptionHash;
const prepareWAMessageMedia = async (message, options) => {
    const logger = options.logger;
    let mediaType;
    for (const key of index_js_2.MEDIA_KEYS) {
        if (key in message) {
            mediaType = key;
        }
    }
    if (!mediaType) {
        throw new boom_1.Boom('Invalid media type', { statusCode: 400 });
    }
    const uploadData = {
        ...message,
        media: message[mediaType]
    };
    delete uploadData[mediaType];
    const annotations = uploadData.statusStickers ?? uploadData.interactiveAnnotations;
    delete uploadData.statusStickers;
    if (annotations) {
        if (mediaType !== 'image' && mediaType !== 'video') {
            throw new boom_1.Boom('status stickers only ride on an image or a video', { statusCode: 400 });
        }
        uploadData.interactiveAnnotations = (0, status_stickers_js_1.normalizeStickers)(annotations);
    }
    const cacheableKey = typeof uploadData.media === 'object' &&
        'url' in uploadData.media &&
        !!uploadData.media.url &&
        !!options.mediaCache &&
        mediaType + ':' + uploadData.media.url.toString();
    if (mediaType === 'document' && !uploadData.fileName) {
        uploadData.fileName = 'file';
    }
    if (!uploadData.mimetype) {
        uploadData.mimetype = MIMETYPE_MAP[mediaType];
    }
    if (cacheableKey) {
        const mediaBuff = await options.mediaCache.get(cacheableKey);
        if (mediaBuff) {
            logger?.debug({ cacheableKey }, 'got media cache hit');
            const obj = index_js_1.proto.Message.decode(mediaBuff);
            const key = `${mediaType}Message`;
            Object.assign(obj[key], { ...uploadData, media: undefined });
            return obj;
        }
    }
    const isNewsletter = !!options.jid && (0, index_js_4.isJidNewsletter)(options.jid);
    if (isNewsletter) {
        logger?.info({ key: cacheableKey }, 'Preparing raw media for newsletter');
        const { filePath, fileSha256, fileLength } = await (0, messages_media_js_1.getRawMediaUploadData)(uploadData.media, options.mediaTypeOverride || mediaType, logger);
        const fileSha256B64 = fileSha256.toString('base64');
        const { mediaUrl, directPath, thumbnailDirectPath, thumbnailSha256 } = await options.upload(filePath, {
            fileEncSha256B64: fileSha256B64,
            mediaType: mediaType,
            timeoutMs: options.mediaUploadTimeoutMs,
            newsletter: isNewsletter
        });
        await fs_1.promises.unlink(filePath);
        const obj = index_js_3.WAProto.Message.fromObject({
            [`${mediaType}Message`]: MessageTypeProto[mediaType].fromObject({
                url: mediaUrl,
                directPath,
                fileSha256,
                fileLength,
                thumbnailDirectPath,
                thumbnailSha256,
                ...uploadData,
                media: undefined
            })
        });
        if (uploadData.ptv) {
            obj.ptvMessage = obj.videoMessage;
            delete obj.videoMessage;
        }
        if (obj.stickerMessage) {
            obj.stickerMessage.stickerSentTs = Date.now();
        }
        if (cacheableKey) {
            logger?.debug({ cacheableKey }, 'set cache');
            await options.mediaCache.set(cacheableKey, index_js_3.WAProto.Message.encode(obj).finish());
        }
        return obj;
    }
    const requiresDurationComputation = mediaType === 'audio' && typeof uploadData.seconds === 'undefined';
    const requiresThumbnailComputation = (mediaType === 'image' || mediaType === 'video') && typeof uploadData['jpegThumbnail'] === 'undefined';
    const requiresWaveformProcessing = mediaType === 'audio' && uploadData.ptt === true && typeof uploadData.waveform === 'undefined';
    const requiresAudioBackground = options.backgroundColor != null && mediaType === 'audio' && uploadData.ptt === true;
    const requiresOriginalForSomeProcessing = requiresDurationComputation || requiresThumbnailComputation;
    const { mediaKey, encFilePath, originalFilePath, fileEncSha256, fileSha256, fileLength } = await (0, messages_media_js_1.encryptedStream)(uploadData.media, options.mediaTypeOverride || mediaType, {
        logger,
        saveOriginalFileIfRequired: requiresOriginalForSomeProcessing,
        opts: options.options
    });
    const fileEncSha256B64 = fileEncSha256.toString('base64');
    const [{ mediaUrl, directPath }] = await Promise.all([
        (async () => {
            const result = await options.upload(encFilePath, {
                fileEncSha256B64,
                mediaType,
                timeoutMs: options.mediaUploadTimeoutMs
            });
            logger?.debug({ mediaType, cacheableKey }, 'uploaded media');
            return result;
        })(),
        (async () => {
            if (requiresAudioBackground) {
                uploadData.backgroundArgb = await assertColor(options.backgroundColor);
                logger?.debug('computed backgroundColor audio status');
            }
            try {
                if (requiresThumbnailComputation) {
                    const { thumbnail, originalImageDimensions } = await (0, messages_media_js_1.generateThumbnail)(originalFilePath, mediaType, options);
                    uploadData.jpegThumbnail = thumbnail;
                    if (!uploadData.width && originalImageDimensions) {
                        uploadData.width = originalImageDimensions.width;
                        uploadData.height = originalImageDimensions.height;
                        logger?.debug('set dimensions');
                    }
                    logger?.debug('generated thumbnail');
                }
                if (requiresDurationComputation) {
                    uploadData.seconds = await (0, messages_media_js_1.getAudioDuration)(originalFilePath);
                    logger?.debug('computed audio duration');
                }
                if (requiresWaveformProcessing) {
                    uploadData.waveform = await (0, messages_media_js_1.getAudioWaveform)(originalFilePath, logger);
                    logger?.debug('processed waveform');
                }
            }
            catch (error) {
                logger?.warn({ trace: error.stack }, 'failed to obtain extra info');
            }
        })()
    ]).finally(async () => {
        try {
            await fs_1.promises.unlink(encFilePath);
            if (originalFilePath) {
                await fs_1.promises.unlink(originalFilePath);
            }
            logger?.debug('removed tmp files');
        }
        catch (error) {
            logger?.warn('failed to remove tmp file');
        }
    });
    const obj = index_js_3.WAProto.Message.fromObject({
        [`${mediaType}Message`]: MessageTypeProto[mediaType].fromObject({
            url: mediaUrl,
            directPath,
            mediaKey,
            fileEncSha256,
            fileSha256,
            fileLength,
            mediaKeyTimestamp: (0, generics_js_1.unixTimestampSeconds)(),
            ...uploadData,
            media: undefined
        })
    });
    if (uploadData.ptv) {
        obj.ptvMessage = obj.videoMessage;
        delete obj.videoMessage;
    }
    if (cacheableKey) {
        logger?.debug({ cacheableKey }, 'set cache');
        await options.mediaCache.set(cacheableKey, index_js_3.WAProto.Message.encode(obj).finish());
    }
    return obj;
};
exports.prepareWAMessageMedia = prepareWAMessageMedia;
const prepareProductMessage = async (message, options) => {
    if (!message.businessOwnerJid) {
        throw new boom_1.Boom('"businessOwnerJid" is missing from the content', { statusCode: 400 });
    }
    const { imageMessage } = await (0, exports.prepareWAMessageMedia)({ image: message.image || message.product.productImage }, options);
    const { image, ...content } = message;
    content.product = {
        currencyCode: 'IDR',
        priceAmount1000: 1000,
        title: index_js_2.LIBRARY_NAME,
        ...message.product,
        productImage: imageMessage
    };
    return content;
};
const prepareStickerPackMessage = async (message, options) => {
    const { cover, stickers = [], name = '📦 Sticker Pack', publisher = 'Nyzzpedia', description = '🏷️ nyzzpedia/baileys' } = message;
    if (stickers.length > 60) {
        throw new boom_1.Boom('Sticker pack exceeds the maximum limit of 60 stickers', { statusCode: 400 });
    }
    if (stickers.length === 0) {
        throw new boom_1.Boom('Sticker pack must contain at least one sticker', { statusCode: 400 });
    }
    if (!cover) {
        throw new boom_1.Boom('Sticker pack must contain a cover', { statusCode: 400 });
    }
    const logger = options.logger;
    let cacheableKey = false;
    if (Array.isArray(stickers) && stickers.length && options.mediaCache) {
        const urls = [];
        for (let i = 0; i < stickers.length; i++) {
            const data = stickers[i].data;
            if (typeof data === 'object' && data?.url) {
                urls.push(data.url);
            }
        }
        if (urls.length > 0) {
            cacheableKey = 'sticker:' + urls.join('@');
        }
    }
    if (cacheableKey) {
        const mediaBuff = await options.mediaCache.get(cacheableKey);
        if (mediaBuff) {
            logger?.debug({ cacheableKey }, 'got media cache hit');
            return index_js_1.proto.Message.StickerPackMessage.decode(mediaBuff);
        }
    }
    const lib = await (0, messages_media_js_1.getImageProcessingLibrary)();
    const hasSharp = 'sharp' in lib && !!lib.sharp?.default;
    const hasImage = 'image' in lib && !!lib.image?.Transformer;
    const hasJimp = 'jimp' in lib && !!lib.jimp?.Jimp;
    if (!hasSharp && !hasImage) {
        throw new boom_1.Boom('No image processing library (sharp or @napi-rs/image) available for converting sticker to WebP.');
    }
    const stickerPackIdValue = (0, generics_js_1.generateMessageIDV2)();
    const stickerData = {};
    const stickerMetadata = new Array(stickers.length);
    for (let i = 0; i < stickers.length; i += CONCURRENCY_LIMIT) {
        const promises = [];
        const chunkEnd = Math.min(i + CONCURRENCY_LIMIT, stickers.length);
        for (let j = i; j < chunkEnd; j++) {
            promises.push((async (index) => {
                const sticker = stickers[index];
                const { stream } = await (0, messages_media_js_1.getStream)(sticker.data);
                const buffer = await (0, messages_media_js_1.toBuffer)(stream);
                let webpBuffer;
                let isAnimated = false;
                if (isWebPBuffer(buffer)) {
                    webpBuffer = buffer;
                    isAnimated = isAnimatedWebP(buffer);
                }
                else if (hasSharp) {
                    webpBuffer = await lib.sharp.default(buffer)
                        .resize(512, 512, { fit: 'inside' })
                        .webp({ quality: 80 })
                        .toBuffer();
                }
                else {
                    webpBuffer = await new lib.image.Transformer(buffer)
                        .resize(512, 512)
                        .webp(80);
                }
                if (webpBuffer.length > 1024 * 1024) {
                    throw new boom_1.Boom(`Sticker at index ${index} exceeds the 1MB size limit`, { statusCode: 400 });
                }
                const hash = (0, crypto_js_1.sha256)(webpBuffer).toString('base64').replace(/\//g, '-');
                const fileName = `${hash}.webp`;
                stickerData[fileName] = [new Uint8Array(webpBuffer), { level: 0 }];
                stickerMetadata[index] = {
                    fileName,
                    mimetype: 'image/webp',
                    isAnimated,
                    emojis: sticker.emojis || ['✨'],
                    accessibilityLabel: sticker.accessibilityLabel || '‎'
                };
            })(j));
        }
        await Promise.all(promises);
    }
    const trayIconFileName = `${stickerPackIdValue}.webp`;
    const { stream: coverStream } = await (0, messages_media_js_1.getStream)(cover);
    const coverBuffer = await (0, messages_media_js_1.toBuffer)(coverStream);
    let coverWebpBuffer;
    if (isWebPBuffer(coverBuffer)) {
        coverWebpBuffer = coverBuffer;
    }
    else if (hasSharp) {
        coverWebpBuffer = await lib.sharp.default(coverBuffer)
            .resize(512, 512, { fit: 'inside' })
            .webp({ quality: 80 })
            .toBuffer();
    }
    else {
        coverWebpBuffer = await new lib.image.Transformer(coverBuffer)
            .resize(512, 512)
            .webp(80);
    }
    stickerData[trayIconFileName] = [new Uint8Array(coverWebpBuffer), { level: 0 }];
    const zipBuffer = await new Promise((resolve, reject) => {
        (0, fflate_1.zip)(stickerData, (error, data) => error ? reject(error) : resolve(Buffer.from(data)));
    });
    const stickerPackUpload = await (0, messages_media_js_1.encryptedStream)(zipBuffer, 'sticker-pack', {
        logger,
        opts: options.options
    });
    let stickerPackUploadResult;
    try {
        stickerPackUploadResult = await options.upload(stickerPackUpload.encFilePath, {
            fileEncSha256B64: stickerPackUpload.fileEncSha256.toString('base64'),
            mediaType: 'sticker-pack',
            timeoutMs: options.mediaUploadTimeoutMs
        });
    }
    finally {
        fs_1.promises.unlink(stickerPackUpload.encFilePath).catch(() => logger?.warn('failed to remove tmp file'));
    }
    const obj = {
        name,
        publisher,
        stickerPackId: stickerPackIdValue,
        packDescription: description,
        stickerPackOrigin: index_js_1.proto.Message.StickerPackMessage.StickerPackOrigin.USER_CREATED,
        stickerPackSize: zipBuffer.length,
        stickers: stickerMetadata,
        fileSha256: stickerPackUpload.fileSha256,
        fileEncSha256: stickerPackUpload.fileEncSha256,
        mediaKey: stickerPackUpload.mediaKey,
        directPath: stickerPackUploadResult.directPath,
        fileLength: stickerPackUpload.fileLength,
        mediaKeyTimestamp: (0, generics_js_1.unixTimestampSeconds)(),
        trayIconFileName
    };
    try {
        let thumbnailBuffer;
        if (hasSharp) {
            thumbnailBuffer = await lib.sharp.default(coverBuffer).resize(252, 252).jpeg().toBuffer();
        }
        else if (hasImage) {
            thumbnailBuffer = await new lib.image.Transformer(coverBuffer).resize(252, 252).jpeg();
        }
        else if (hasJimp) {
            const jimpImage = await lib.jimp.Jimp.read(coverBuffer);
            thumbnailBuffer = await jimpImage.resize({ w: 252, h: 252 }).getBuffer('image/jpeg');
        }
        else {
            throw new Error('No image processing library available for thumbnail generation');
        }
        if (!thumbnailBuffer || thumbnailBuffer.length === 0) {
            throw new Error('Failed to generate thumbnail buffer');
        }
        const thumbUpload = await (0, messages_media_js_1.encryptedStream)(thumbnailBuffer, 'thumbnail-sticker-pack', {
            logger,
            opts: options.options,
            mediaKey: stickerPackUpload.mediaKey
        });
        let thumbUploadResult;
        try {
            thumbUploadResult = await options.upload(thumbUpload.encFilePath, {
                fileEncSha256B64: thumbUpload.fileEncSha256.toString('base64'),
                mediaType: 'thumbnail-sticker-pack',
                timeoutMs: options.mediaUploadTimeoutMs
            });
        }
        finally {
            fs_1.promises.unlink(thumbUpload.encFilePath).catch(() => logger?.warn('failed to remove tmp file'));
        }
        Object.assign(obj, {
            thumbnailDirectPath: thumbUploadResult.directPath,
            thumbnailSha256: thumbUpload.fileSha256,
            thumbnailEncSha256: thumbUpload.fileEncSha256,
            thumbnailHeight: 252,
            thumbnailWidth: 252,
            imageDataHash: (0, crypto_js_1.sha256)(thumbnailBuffer).toString('base64')
        });
    }
    catch (error) {
        logger?.warn(`Thumbnail generation failed: ${error}`);
    }
    if (cacheableKey) {
        logger?.debug({ cacheableKey }, 'set cache (background)');
        options.mediaCache.set(cacheableKey, index_js_3.WAProto.Message.StickerPackMessage.encode(obj).finish());
    }
    return index_js_3.WAProto.Message.StickerPackMessage.fromObject(obj);
};
const buttonLimitFor = buttons => buttons[0]?.name === 'quick_reply'
    ? native_flow_js_1.NATIVE_FLOW_BUTTON_LIMIT.quickReply
    : native_flow_js_1.NATIVE_FLOW_BUTTON_LIMIT.other;
const nativeFlowButtonsViolateConstraints = (buttons = []) => {
    if (!buttons.length) {
        return false;
    }
    const isQuickReply = button => button?.name === 'quick_reply';
    const firstIsQuickReply = isQuickReply(buttons[0]);
    if (buttons.length > buttonLimitFor(buttons)) {
        return true;
    }
    return !buttons.slice(1).every(button => {
        const mapped = (0, native_flow_js_1.getNativeFlowNameByButtonName)(button?.name);
        const nameAllowed = mapped == null || native_flow_js_1.WEB_SUPPORTED_INTERACTIVE_FLOWS.includes(mapped);
        return nameAllowed && firstIsQuickReply === isQuickReply(button);
    });
};
exports.nativeFlowButtonsViolateConstraints = nativeFlowButtonsViolateConstraints;
const warnOnNativeFlowConstraints = (buttons, logger) => {
    if (!logger?.warn || !(0, exports.nativeFlowButtonsViolateConstraints)(buttons)) {
        return;
    }
    const limit = buttonLimitFor(buttons);
    const kinds = [...new Set(buttons.map(button => button?.name))];
    logger.warn({ buttons: buttons.length, limit, kinds }, 'these native flow buttons break the client\'s button constraints, '
        + 'so it cannot work out a flow name and draws the whole message as unsupported: keep every button the same kind as the first '
        + `and at most ${limit} of them`);
};
const prepareNativeFlowButtons = (message, options) => {
    const buttons = message.nativeFlow;
    const isButtonsFieldArray = Array.isArray(buttons);
    const correctedField = isButtonsFieldArray ? buttons : buttons.buttons;
    const messageParamsJson = {};
    if ((0, exports.hasOptionalProperty)(message, 'offerText') && !!message.offerText) {
        Object.assign(messageParamsJson, {
            limited_time_offer: {
                text: message.offerText || index_js_2.LIBRARY_NAME,
                url: message.offerUrl || index_js_2.DONATE_URL,
                copy_code: message.offerCode,
                expiration_time: message.offerExpiration
            }
        });
    }
    if ((0, exports.hasOptionalProperty)(message, 'optionText') && !!message.optionText) {
        Object.assign(messageParamsJson, {
            bottom_sheet: {
                in_thread_buttons_limit: 1,
                divider_indices: Array.from({ length: correctedField.length }, (_, index) => index),
                list_title: message.optionTitle || '📄 Select Options',
                button_title: message.optionText
            }
        });
    }
    const prepared = correctedField.map(button => {
        const buttonText = button.text || button.buttonText;
        const buttonIcon = button.icon?.toUpperCase();
        if ((0, exports.hasOptionalProperty)(button, 'id') && !!button.id) {
            return {
                name: 'quick_reply',
                buttonParamsJson: JSON.stringify({
                    display_text: buttonText || '👉🏻 Click',
                    id: button.id,
                    icon: buttonIcon
                })
            };
        }
        else if ((0, exports.hasOptionalProperty)(button, 'copy') && !!button.copy) {
            return {
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({
                    display_text: buttonText || '📋 Copy',
                    copy_code: button.copy,
                    icon: buttonIcon
                })
            };
        }
        else if ((0, exports.hasOptionalProperty)(button, 'url') && !!button.url) {
            return {
                name: 'cta_url',
                buttonParamsJson: JSON.stringify({
                    display_text: buttonText || '🌐 Visit',
                    url: button.url,
                    merchant_url: button.url,
                    webview_interaction: button.useWebview,
                    icon: buttonIcon
                })
            };
        }
        else if ((0, exports.hasOptionalProperty)(button, 'call') && !!button.call) {
            return {
                name: 'cta_call',
                buttonParamsJson: JSON.stringify({
                    display_text: buttonText || '📞 Call',
                    phone_number: button.call,
                    icon: buttonIcon
                })
            };
        }
        else if ((0, exports.hasOptionalProperty)(button, 'sections') && !!button.sections) {
            return {
                name: 'single_select',
                buttonParamsJson: JSON.stringify({
                    title: buttonText || '📋 Select',
                    sections: button.sections,
                    icon: buttonIcon
                })
            };
        }
        return button;
    });
    warnOnNativeFlowConstraints(prepared, options?.logger);
    return {
        buttons: prepared,
        messageParamsJson: JSON.stringify(messageParamsJson),
        name: message.flowName || 'mixed',
        messageVersion: 1
    };
};
const prepareDisappearingMessageSettingContent = (ephemeralExpiration) => {
    ephemeralExpiration = ephemeralExpiration || 0;
    const content = {
        ephemeralMessage: {
            message: {
                protocolMessage: {
                    type: index_js_3.WAProto.Message.ProtocolMessage.Type.EPHEMERAL_SETTING,
                    ephemeralExpiration
                }
            }
        }
    };
    return index_js_3.WAProto.Message.fromObject(content);
};
exports.prepareDisappearingMessageSettingContent = prepareDisappearingMessageSettingContent;
const generateForwardMessageContent = (message, forceForward) => {
    let content = message.message;
    if (!content) {
        throw new boom_1.Boom('no content in message', { statusCode: 400 });
    }
    content = (0, exports.normalizeMessageContent)(content);
    content = index_js_1.proto.Message.decode(index_js_1.proto.Message.encode(content).finish());
    let key = Object.keys(content)[0];
    let score = content?.[key]?.contextInfo?.forwardingScore || 0;
    score += message.key.fromMe && !forceForward ? 0 : 1;
    if (key === 'conversation') {
        content.extendedTextMessage = { text: content[key] };
        delete content.conversation;
        key = 'extendedTextMessage';
    }
    const key_ = content?.[key];
    if (score > 0) {
        key_.contextInfo = { forwardingScore: score, isForwarded: true };
    }
    else {
        key_.contextInfo = {};
    }
    return content;
};
exports.generateForwardMessageContent = generateForwardMessageContent;
const hasNonNullishProperty = (message, key) => {
    return message != null &&
        typeof message === 'object' &&
        key in message &&
        message[key] != null;
};
exports.hasNonNullishProperty = hasNonNullishProperty;
const hasOptionalProperty = (obj, key) => {
    return obj != null &&
        typeof obj === 'object' &&
        key in obj &&
        obj[key] != null;
};
exports.hasOptionalProperty = hasOptionalProperty;
const hasValidAlbumMedia = (message) => {
    return !!(message.imageMessage ||
        message.videoMessage);
};
exports.hasValidAlbumMedia = hasValidAlbumMedia;
const hasValidInteractiveHeader = (message) => {
    return !!(message.imageMessage ||
        message.videoMessage ||
        message.documentMessage ||
        message.productMessage ||
        message.locationMessage);
};
exports.hasValidInteractiveHeader = hasValidInteractiveHeader;
const headerText = ({ title, subtitle }) => ({
    ...(title ? { title } : {}),
    ...(subtitle ? { subtitle } : {})
});
const hasValidCarouselHeader = (message) => {
    return !!(message.imageMessage ||
        message.videoMessage ||
        message.productMessage);
};
exports.hasValidCarouselHeader = hasValidCarouselHeader;
const generateWAMessageContent = async (message, options) => {
    var _a, _b;
    let m = {};
    if ((0, exports.hasNonNullishProperty)(message, 'raw')) {
        delete message.raw;
        return message;
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'richLink')) {
        const { text, url, title, description, image, large = true, previewType, thumbnailWidth, ...rest } = message.richLink;
        if (!url || typeof url !== 'string') {
            throw new boom_1.Boom('richLink needs a url', { statusCode: 400 });
        }
        let body = text ?? url;
        if (!body.includes(url)) {
            body = `${body}\n\n${url}`;
        }
        const extContent = {
            ...rest,
            text: body,
            matchedText: url,
            title,
            description,
            previewType: previewType ?? 0
        };
        if (image) {
            const thumbnails = await (0, exports.prepareLinkThumbnail)(image, options, { thumbnailWidth, upload: large });
            extContent.jpegThumbnail = thumbnails.jpegThumbnail;
            const hq = thumbnails.highQualityThumbnail;
            if (hq) {
                extContent.thumbnailDirectPath = hq.directPath;
                extContent.mediaKey = hq.mediaKey;
                extContent.mediaKeyTimestamp = hq.mediaKeyTimestamp;
                extContent.thumbnailSha256 = hq.fileSha256;
                extContent.thumbnailEncSha256 = hq.fileEncSha256;
                extContent.thumbnailWidth = hq.width;
                extContent.thumbnailHeight = hq.height;
            }
        }
        m.extendedTextMessage = trimEmptyValues(extContent);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'text')) {
        const extContent = { text: message.text };
        let urlInfo = message.linkPreview;
        if (typeof urlInfo === 'undefined') {
            urlInfo = await (0, exports.generateLinkPreviewIfRequired)(message.text, options.getUrlInfo, options.logger);
        }
        if (urlInfo?.image && !urlInfo.highQualityThumbnail) {
            urlInfo = {
                ...urlInfo,
                ...(await (0, exports.prepareLinkThumbnail)(urlInfo.image, options, {
                    thumbnailWidth: urlInfo.thumbnailWidth,
                    upload: urlInfo.large !== false
                }))
            };
        }
        if (urlInfo) {
            extContent.matchedText = urlInfo['matched-text'];
            extContent.jpegThumbnail = urlInfo.jpegThumbnail;
            extContent.description = urlInfo.description;
            extContent.title = urlInfo.title;
            extContent.previewType = urlInfo.previewType ?? 0;
            extContent.linkPreviewMetadata = urlInfo.linkPreviewMetadata;
            const img = urlInfo.highQualityThumbnail;
            if (img) {
                extContent.thumbnailDirectPath = img.directPath;
                extContent.mediaKey = img.mediaKey;
                extContent.mediaKeyTimestamp = img.mediaKeyTimestamp;
                extContent.thumbnailWidth = img.width;
                extContent.thumbnailHeight = img.height;
                extContent.thumbnailSha256 = img.fileSha256;
                extContent.thumbnailEncSha256 = img.fileEncSha256;
            }
        }
        const faviconData = message.favicon;
        if (faviconData && typeof options.upload === 'function') {
            const { imageMessage } = await (0, exports.prepareWAMessageMedia)({
                image: faviconData
            }, options);
            extContent.faviconMMSMetadata = {
                thumbnailDirectPath: imageMessage.directPath,
                mediaKey: imageMessage.mediaKey,
                mediaKeyTimestamp: imageMessage.mediaKeyTimestamp,
                thumbnailWidth: 32,
                thumbnailHeight: 32,
                thumbnailSha256: imageMessage.fileSha256,
                thumbnailEncSha256: imageMessage.fileEncSha256
            };
        }
        if (options.backgroundColor != null) {
            extContent.backgroundArgb = await assertColor(options.backgroundColor);
        }
        if (options.textColor != null) {
            extContent.textArgb = await assertColor(options.textColor);
        }
        if (options.font != null) {
            extContent.font = options.font;
        }
        if ((0, exports.hasNonNullishProperty)(message, 'socialPreview')) {
            if (!extContent.matchedText) {
                options.logger?.warn?.('socialPreview rides on a link preview and this message has no matched link, '
                    + 'so nothing is attached to anything. Adding the link fixes this warning but not the rendering: '
                    + 'no client reads these fields back out of a message you send, so socialPreview is for decoding '
                    + 'what Meta sends, not for drawing your own card');
            }
            Object.assign(extContent, (0, link_preview_metadata_js_1.buildSocialPreview)(message.socialPreview));
        }
        m.extendedTextMessage = extContent;
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'contacts')) {
        const contactLen = message.contacts.contacts.length;
        if (!contactLen) {
            throw new boom_1.Boom('require atleast 1 contact', { statusCode: 400 });
        }
        if (contactLen === 1) {
            m.contactMessage = index_js_3.WAProto.Message.ContactMessage.create(message.contacts.contacts[0]);
        }
        else {
            m.contactsArrayMessage = index_js_3.WAProto.Message.ContactsArrayMessage.create(message.contacts);
        }
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'location')) {
        m.locationMessage = index_js_3.WAProto.Message.LocationMessage.create(message.location);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'react')) {
        if (!message.react.senderTimestampMs) {
            message.react.senderTimestampMs = Date.now();
        }
        m.reactionMessage = index_js_3.WAProto.Message.ReactionMessage.create(message.react);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'delete')) {
        m.protocolMessage = {
            key: message.delete,
            type: index_js_3.WAProto.Message.ProtocolMessage.Type.REVOKE
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'forward')) {
        m = (0, exports.generateForwardMessageContent)(message.forward, message.force);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'disappearingMessagesInChat')) {
        const exp = typeof message.disappearingMessagesInChat === 'boolean'
            ? message.disappearingMessagesInChat
                ? index_js_2.WA_DEFAULT_EPHEMERAL
                : 0
            : message.disappearingMessagesInChat;
        m = (0, exports.prepareDisappearingMessageSettingContent)(exp);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'groupInvite')) {
        m.groupInviteMessage = {};
        m.groupInviteMessage.inviteCode = message.groupInvite.inviteCode;
        m.groupInviteMessage.inviteExpiration = message.groupInvite.inviteExpiration;
        m.groupInviteMessage.caption = message.groupInvite.text;
        m.groupInviteMessage.groupJid = message.groupInvite.jid;
        m.groupInviteMessage.groupName = message.groupInvite.subject;
        if (options.getProfilePicUrl) {
            const pfpUrl = await options.getProfilePicUrl(message.groupInvite.jid, 'preview');
            if (pfpUrl) {
                const resp = await fetch(pfpUrl, { method: 'GET', dispatcher: options?.options?.dispatcher });
                if (resp.ok) {
                    const buf = Buffer.from(await resp.arrayBuffer());
                    m.groupInviteMessage.jpegThumbnail = buf;
                }
            }
        }
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'stickers')) {
        m.stickerPackMessage = await prepareStickerPackMessage(message, options);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'pin')) {
        m.pinInChatMessage = {};
        m.messageContextInfo = {};
        m.pinInChatMessage.key = message.pin;
        m.pinInChatMessage.type = message.type;
        m.pinInChatMessage.senderTimestampMs = Date.now();
        m.messageContextInfo.messageAddOnDurationInSecs = message.type === 1 ? message.time || 86400 : 0;
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'keep')) {
        m.keepInChatMessage = {};
        m.keepInChatMessage.key = message.keep;
        m.keepInChatMessage.keepType = message.type;
        m.keepInChatMessage.timestampMs = Date.now();
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'flowReply')) {
        m.interactiveResponseMessage = {
            body: {
                format: message.flowReply.format || index_js_1.proto.Message.InteractiveResponseMessage.Body.Format.DEFAULT,
                text: message.flowReply.text
            },
            nativeFlowResponseMessage: {
                name: message.flowReply.name,
                paramsJson: message.flowReply.paramsJson || '{}',
                version: message.flowReply.version || 1
            }
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'buttonReply')) {
        switch (message.type) {
            case 'template':
                m.templateButtonReplyMessage = {
                    selectedDisplayText: message.buttonReply.displayText,
                    selectedId: message.buttonReply.id,
                    selectedIndex: message.buttonReply.index
                };
                break;
            case 'plain':
                m.buttonsResponseMessage = {
                    selectedButtonId: message.buttonReply.id,
                    selectedDisplayText: message.buttonReply.displayText,
                    type: index_js_1.proto.Message.ButtonsResponseMessage.Type.DISPLAY_TEXT
                };
                break;
        }
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'listReply')) {
        m.listResponseMessage = {
            description: message.listReply.description,
            listType: index_js_1.proto.Message.ListResponseMessage.ListType.SINGLE_SELECT,
            singleSelectReply: {
                selectedRowId: message.listReply.id
            },
            title: message.listReply.title
        };
    }
    else if ((0, exports.hasOptionalProperty)(message, 'ptv') && message.ptv) {
        const { videoMessage } = await (0, exports.prepareWAMessageMedia)({ video: message.video }, options);
        m.ptvMessage = videoMessage;
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'product')) {
        m.productMessage = await prepareProductMessage(message, options);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'event')) {
        m.eventMessage = {};
        const startTime = eventSeconds(message.event.startDate, 'startDate');
        if (message.event.call && options.getCallLink) {
            const token = await options.getCallLink(message.event.call, { startTime });
            m.eventMessage.joinLink = (message.event.call === 'audio' ? index_js_2.CALL_AUDIO_PREFIX : index_js_2.CALL_VIDEO_PREFIX) + token;
        }
        m.messageContextInfo = {
            messageSecret: message.event.messageSecret || (0, crypto_1.randomBytes)(32)
        };
        m.eventMessage.name = message.event.name;
        m.eventMessage.description = message.event.description;
        m.eventMessage.startTime = startTime;
        m.eventMessage.endTime = message.event.endDate ? eventSeconds(message.event.endDate, 'endDate') : undefined;
        m.eventMessage.isCanceled = message.event.isCancelled ?? false;
        m.eventMessage.extraGuestsAllowed = message.event.extraGuestsAllowed;
        m.eventMessage.isScheduleCall = message.event.isScheduleCall ?? false;
        m.eventMessage.location = message.event.location;
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'poll')) {
        (_a = message.poll).selectableCount || (_a.selectableCount = 0);
        (_b = message.poll).toAnnouncementGroup || (_b.toAnnouncementGroup = false);
        if (!Array.isArray(message.poll.values)) {
            throw new boom_1.Boom('Invalid poll values', { statusCode: 400 });
        }
        if (message.poll.selectableCount < 0 || message.poll.selectableCount > message.poll.values.length) {
            throw new boom_1.Boom(`poll.selectableCount in poll should be >= 0 and <= ${message.poll.values.length}`, {
                statusCode: 400
            });
        }
        let hasPollOptionImage = false;
        const pollOptions = [];
        for (const value of message.poll.values) {
            if (typeof value === 'string') {
                pollOptions.push({ optionName: value });
                continue;
            }
            if (!value?.name) {
                throw new boom_1.Boom('Each photo poll option needs a name', { statusCode: 400 });
            }
            if (value.optionHash) {
                hasPollOptionImage = true;
                pollOptions.push({ optionName: value.name, optionHash: value.optionHash });
                continue;
            }
            if (!value.image) {
                pollOptions.push({ optionName: value.name });
                continue;
            }
            const prepared = await (0, exports.prepareWAMessageMedia)({ image: value.image }, options);
            hasPollOptionImage = true;
            pollOptions.push({
                optionName: value.name,
                optionHash: (0, exports.getPollOptionHash)(value.name, prepared.imageMessage?.fileSha256)
            });
        }
        const usesExtendedPollSettings = Boolean(message.poll.endDate) ||
            message.poll.hideVoter === true ||
            message.poll.canAddOption === true;
        const pollCreationMessage = {
            name: message.poll.name,
            selectableOptionsCount: message.poll.selectableCount,
            options: pollOptions,
            endTime: message.poll.endDate ? message.poll.endDate.getTime() : undefined,
            hideParticipantName: message.poll.hideVoter || undefined,
            allowAddOption: message.poll.canAddOption || undefined
        };
        if (hasPollOptionImage) {
            pollCreationMessage.pollContentType = index_js_1.proto.Message.PollContentType.IMAGE;
        }
        if (message.poll.toAnnouncementGroup) {
            m.pollCreationMessageV2 = pollCreationMessage;
        }
        else {
            if (message.poll.pollType === 1) {
                if (!message.poll.correctAnswer) {
                    throw new boom_1.Boom('No "correctAnswer" provided for quiz', { statusCode: 400 });
                }
                m.pollCreationMessageV5 = {
                    ...pollCreationMessage,
                    correctAnswer: {
                        optionName: message.poll.correctAnswer.toString()
                    },
                    pollType: 1,
                    selectableOptionsCount: 1
                };
            }
            else if (hasPollOptionImage) {
                m.pollCreationMessageV3 = pollCreationMessage;
            }
            else if (usesExtendedPollSettings) {
                m.pollCreationMessageV6 = pollCreationMessage;
            }
            else if (message.poll.selectableCount === 1) {
                m.pollCreationMessageV3 = pollCreationMessage;
            }
            else {
                m.pollCreationMessage = pollCreationMessage;
            }
        }
        m.messageContextInfo = {
            messageSecret: message.poll.messageSecret || (0, crypto_1.randomBytes)(32)
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'pollResult')) {
        const pollResultSnapshotMessage = {
            name: message.pollResult.name,
            pollVotes: message.pollResult.votes.map(vote => ({
                optionName: vote.name,
                optionVoteCount: parseInt(vote.voteCount)
            }))
        };
        if (message.pollResult.pollType === 1) {
            pollResultSnapshotMessage.pollType = index_js_1.proto.Message.PollType.QUIZ;
            m.pollResultSnapshotMessageV3 = pollResultSnapshotMessage;
        }
        else {
            pollResultSnapshotMessage.pollType = index_js_1.proto.Message.PollType.POLL;
            m.pollResultSnapshotMessage = pollResultSnapshotMessage;
        }
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'pollUpdate')) {
        if (!message.pollUpdate.key) {
            throw new boom_1.Boom('Message key is required', { statusCode: 400 });
        }
        if (!message.pollUpdate.vote) {
            throw new boom_1.Boom('Encrypted vote payload is required', { statusCode: 400 });
        }
        m.pollUpdateMessage = {
            metadata: message.pollUpdate.metadata,
            pollCreationMessageKey: message.pollUpdate.key,
            senderTimestampMs: Date.now(),
            vote: message.pollUpdate.vote
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'paymentInviteServiceType')) {
        m.paymentInviteMessage = {
            expiryTimestamp: Date.now(),
            serviceType: message.paymentInviteServiceType
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'orderText')) {
        if (!Buffer.isBuffer(message.thumbnail)) {
            throw new boom_1.Boom('Must provide thumbnail buffer in order message', { statusCode: 400 });
        }
        m.orderMessage = {
            itemCount: 1,
            messageVersion: 1,
            orderTitle: index_js_2.LIBRARY_NAME,
            status: index_js_1.proto.Message.OrderMessage.OrderStatus.INQUIRY,
            surface: index_js_1.proto.Message.OrderMessage.OrderSurface.CATALOG,
            token: (0, generics_js_1.generateMessageIDV2)(),
            totalAmount1000: 1000,
            totalCurrencyCode: 'IDR',
            ...message,
            message: message.orderText
        };
        delete m.orderMessage.orderText;
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'album')) {
        if (!Array.isArray(message.album)) {
            throw new boom_1.Boom('Invalid album type. Expected an array.', { statusCode: 400 });
        }
        let videoCount = 0;
        for (let i = 0; i < message.album.length; i++) {
            if (message.album[i].video)
                videoCount++;
        }
        ;
        let imageCount = 0;
        for (let i = 0; i < message.album.length; i++) {
            if (message.album[i].image)
                imageCount++;
        }
        ;
        if ((videoCount + imageCount) < 2) {
            throw new boom_1.Boom('Minimum provide 2 media to upload album message', { statusCode: 400 });
        }
        m.albumMessage = {
            expectedImageCount: imageCount,
            expectedVideoCount: videoCount,
            ...(message.caption ? { caption: String(message.caption) } : {})
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'sharePhoneNumber')) {
        m.protocolMessage = {
            type: index_js_1.proto.Message.ProtocolMessage.Type.SHARE_PHONE_NUMBER
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'requestPhoneNumber')) {
        m.requestPhoneNumberMessage = {};
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'limitSharing')) {
        m.protocolMessage = {
            type: index_js_1.proto.Message.ProtocolMessage.Type.LIMIT_SHARING,
            limitSharing: {
                sharingLimited: message.limitSharing === true,
                trigger: 1,
                limitSharingSettingTimestamp: Date.now(),
                initiatedByMe: true
            }
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'music')) {
        m.musicMessage = (0, status_stickers_js_1.buildMusicMessage)(message.music);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'splitPayment')) {
        m.splitPaymentMessage = (0, payment_messages_js_1.buildSplitPayment)(message.splitPayment);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'splitPaymentUpdate')) {
        m.splitPaymentUpdateMessage = (0, payment_messages_js_1.buildSplitPaymentUpdate)(message.splitPaymentUpdate);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'paymentReminder')) {
        m.paymentReminderMessage = (0, payment_messages_js_1.buildPaymentReminder)(message.paymentReminder);
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'song')) {
        const { audio, artwork, title, author, url, largeThumbnail = true, thumbnailWidth = 640, mediaType = 1, ...rest } = message.song;
        if (!audio) {
            throw new boom_1.Boom('song needs audio', { statusCode: 400 });
        }
        const mimetype = rest.mimetype ?? 'audio/mpeg';
        if (rest.ptt === true && !/opus/i.test(mimetype)) {
            options.logger?.warn?.({ mimetype }, 'ptt asks for a voice note but this is not opus, and nothing here transcodes it');
        }
        m = await (0, exports.prepareWAMessageMedia)({ audio, ...rest, mimetype }, options);
        const thumbnail = artwork ? await songThumbnail(artwork, thumbnailWidth, options.logger) : undefined;
        m.audioMessage.contextInfo = {
            ...m.audioMessage.contextInfo,
            externalAdReply: trimEmptyValues({
                title: title || index_js_2.LIBRARY_NAME,
                body: author,
                thumbnail,
                mediaType,
                renderLargerThumbnail: !!largeThumbnail,
                showAdAttribution: false,
                sourceUrl: url,
                mediaUrl: url
            })
        };
    }
    else {
        m = await (0, exports.prepareWAMessageMedia)(message, options);
    }
    if ((0, exports.hasNonNullishProperty)(message, 'buttons')) {
        const buttonsMessage = {
            buttons: message.buttons.map(button => {
                const buttonText = button.text || button.buttonText;
                if ((0, exports.hasOptionalProperty)(button, 'sections')) {
                    return {
                        nativeFlowInfo: {
                            name: 'single_select',
                            paramsJson: JSON.stringify({
                                title: buttonText,
                                sections: button.sections
                            })
                        },
                        type: index_js_3.ButtonType.NATIVE_FLOW
                    };
                }
                else if ((0, exports.hasOptionalProperty)(button, 'name')) {
                    return {
                        nativeFlowInfo: {
                            name: button.name,
                            paramsJson: button.paramsJson
                        },
                        type: index_js_3.ButtonType.NATIVE_FLOW
                    };
                }
                return {
                    buttonId: button.id || button.buttonId,
                    buttonText: typeof buttonText === 'string' ? { displayText: buttonText } : buttonText,
                    type: button.type || index_js_3.ButtonType.RESPONSE
                };
            })
        };
        if ((0, exports.hasOptionalProperty)(message, 'text')) {
            buttonsMessage.contentText = message.text;
            buttonsMessage.headerType = index_js_3.ButtonHeaderType.EMPTY;
        }
        else {
            if ((0, exports.hasOptionalProperty)(message, 'caption')) {
                buttonsMessage.contentText = message.caption;
            }
            const type = Object.keys(m)[0].replace('Message', '').toUpperCase();
            buttonsMessage.headerType = index_js_3.ButtonHeaderType[type];
            Object.assign(buttonsMessage, m);
        }
        if ((0, exports.hasOptionalProperty)(message, 'footer')) {
            buttonsMessage.footerText = message.footer;
        }
        m = { buttonsMessage };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'sections')) {
        const listMessage = {
            sections: message.sections,
            buttonText: message.buttonText,
            title: message.title,
            footerText: message.footer,
            description: message.text,
            listType: index_js_3.ListType.SINGLE_SELECT
        };
        m = { listMessage };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'templateButtons')) {
        const hydratedTemplate = {
            hydratedButtons: message.templateButtons.map((button, i) => {
                const buttonText = button.text || button.buttonText;
                if ((0, exports.hasOptionalProperty)(button, 'id')) {
                    return {
                        index: i,
                        quickReplyButton: {
                            displayText: buttonText || '👉🏻 Click',
                            id: button.id
                        }
                    };
                }
                else if ((0, exports.hasOptionalProperty)(button, 'url')) {
                    return {
                        index: i,
                        urlButton: {
                            displayText: buttonText || '🌐 Visit',
                            url: button.url
                        }
                    };
                }
                else if ((0, exports.hasOptionalProperty)(button, 'call')) {
                    return {
                        index: i,
                        callButton: {
                            displayText: buttonText || '📞 Call',
                            phoneNumber: button.call
                        }
                    };
                }
                button.index = button.index || i;
                return button;
            })
        };
        if ((0, exports.hasOptionalProperty)(message, 'text')) {
            hydratedTemplate.hydratedContentText = message.text;
        }
        else {
            if ((0, exports.hasOptionalProperty)(message, 'caption')) {
                hydratedTemplate.hydratedTitleText = message.title;
                hydratedTemplate.hydratedContentText = message.caption;
            }
            ;
            Object.assign(hydratedTemplate, m);
        }
        if ((0, exports.hasOptionalProperty)(message, 'footer')) {
            hydratedTemplate.hydratedFooterText = message.footer;
        }
        hydratedTemplate.templateId = message.id || 'template-' + Date.now();
        m = {
            templateMessage: {
                hydratedFourRowTemplate: hydratedTemplate,
                hydratedTemplate: hydratedTemplate
            }
        };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'nativeFlow')) {
        const interactiveMessage = {
            nativeFlowMessage: prepareNativeFlowButtons(message, options)
        };
        if ((0, exports.hasNonNullishProperty)(message, 'bloksWidget')) {
            interactiveMessage.bloksWidget = message.bloksWidget;
        }
        if ((0, exports.hasOptionalProperty)(message, 'bizJid')) {
            interactiveMessage.collectionMessage = {
                bizJid: message.bizJid,
                id: message.id,
                messageVersion: 1
            };
        }
        else if ((0, exports.hasOptionalProperty)(message, 'shopSurface')) {
            interactiveMessage.shopStorefrontMessage = {
                surface: message.shopSurface,
                id: message.id,
                messageVersion: 1
            };
        }
        if ((0, exports.hasOptionalProperty)(message, 'text')) {
            interactiveMessage.body = { text: message.text };
        }
        else {
            if ((0, exports.hasOptionalProperty)(message, 'caption')) {
                const isValidHeader = (0, exports.hasValidInteractiveHeader)(m);
                if (!isValidHeader) {
                    throw new boom_1.Boom('Invalid media type for interactive message header', { statusCode: 400 });
                }
                interactiveMessage.header = {
                    ...headerText(message),
                    hasMediaAttachment: isValidHeader
                };
                interactiveMessage.body = { text: message.caption };
            }
            if ((0, exports.hasOptionalProperty)(message, 'thumbnail') && !!message.thumbnail) {
                interactiveMessage.jpegThumbnail = message.thumbnail;
            }
            Object.assign(interactiveMessage.header, m);
        }
        if ((0, exports.hasOptionalProperty)(message, 'audioFooter')) {
            const { audioMessage } = await (0, exports.prepareWAMessageMedia)({
                audio: message.audioFooter
            }, options);
            interactiveMessage.footer = {
                audioMessage,
                hasMediaAttachment: true
            };
        }
        else if ((0, exports.hasOptionalProperty)(message, 'footer')) {
            interactiveMessage.footer = { text: message.footer };
        }
        m = { interactiveMessage };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'cards')) {
        const interactiveMessage = {
            carouselMessage: {
                cards: await Promise.all(message.cards.map(async (card) => {
                    let carouselHeader = {};
                    if ((0, exports.hasNonNullishProperty)(card, 'product')) {
                        carouselHeader.productMessage = await prepareProductMessage(card, options);
                    }
                    else {
                        carouselHeader = await (0, exports.prepareWAMessageMedia)(card, options).catch(() => ({}));
                    }
                    const isValidHeader = (0, exports.hasValidCarouselHeader)(carouselHeader);
                    if (!isValidHeader) {
                        throw new boom_1.Boom('Invalid media type for carousel card', { statusCode: 400 });
                    }
                    const carouselCard = {
                        nativeFlowMessage: prepareNativeFlowButtons(card.nativeFlow ? card : [], options)
                    };
                    if ((0, exports.hasOptionalProperty)(card, 'text')) {
                        carouselCard.body = { text: card.text };
                    }
                    else {
                        if ((0, exports.hasOptionalProperty)(card, 'caption')) {
                            carouselCard.header = {
                                ...headerText(card),
                                hasMediaAttachment: isValidHeader
                            };
                            carouselCard.body = { text: card.caption };
                        }
                        if ((0, exports.hasOptionalProperty)(card, 'thumbnail') && !!card.thumbnail) {
                            carouselCard.jpegThumbnail = card.thumbnail;
                        }
                        Object.assign(carouselCard.header, carouselHeader);
                    }
                    if ((0, exports.hasOptionalProperty)(card, 'audioFooter')) {
                        const { audioMessage } = await (0, exports.prepareWAMessageMedia)({
                            audio: card.audioFooter
                        }, options);
                        carouselCard.footer = {
                            audioMessage,
                            hasMediaAttachment: true
                        };
                    }
                    else if ((0, exports.hasOptionalProperty)(card, 'footer')) {
                        carouselCard.footer = { text: card.footer };
                    }
                    return carouselCard;
                })),
                carouselCardType: index_js_3.CarouselCardType.UNKNOWN,
                messageVersion: 1
            }
        };
        if ((0, exports.hasOptionalProperty)(message, 'text')) {
            interactiveMessage.body = { text: message.text };
        }
        if ((0, exports.hasOptionalProperty)(message, 'footer')) {
            interactiveMessage.footer = { text: message.footer };
        }
        m = { interactiveMessage };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'requestPaymentFrom')) {
        const requestPaymentMessage = {
            amount: {
                currencyCode: 'IDR',
                offset: 1000,
                value: 1000
            },
            amount1000: 1000,
            currencyCodeIso4217: 'IDR',
            expiryTimestamp: Date.now(),
            noteMessage: m,
            requestFrom: message.requestPaymentFrom,
            ...message
        };
        delete requestPaymentMessage.requestPaymentFrom;
        if ((0, exports.hasNonNullishProperty)(m, 'extendedTextMessage') || (0, exports.hasNonNullishProperty)(m, 'stickerMessage')) {
            Object.assign(requestPaymentMessage.noteMessage, m);
        }
        else {
            throw new boom_1.Boom('Invalid message type for request payment note message', { statusCode: 400 });
        }
        m = { requestPaymentMessage };
    }
    else if ((0, exports.hasNonNullishProperty)(message, 'invoiceNote')) {
        const attachment = m.imageMessage || m.documentMessage;
        const type = Object.keys(m)[0].replace('Message', '').toUpperCase();
        const invoiceMessage = {
            attachmentType: index_js_1.proto.Message.InvoiceMessage.AttachmentType[type === 'DOCUMENT' ? 'PDF' : 'IMAGE'],
            note: message.invoiceNote
        };
        if (attachment) {
            const { directPath, fileEncSha256, fileSha256, jpegThumbnail = undefined, mediaKey, mediaKeyTimestamp, mimetype } = attachment;
            Object.assign(invoiceMessage, {
                attachmentDirectPath: directPath,
                attachmentFileEncSha256: fileEncSha256,
                attachmentFileSha256: fileSha256,
                attachmentJpegThumbnail: jpegThumbnail,
                attachmentMediaKey: mediaKey,
                attachmentMediaKeyTimestamp: mediaKeyTimestamp,
                attachmentMimetype: mimetype,
                token: (0, generics_js_1.generateMessageIDV2)()
            });
        }
        else {
            throw new boom_1.Boom('Invalid media type for invoice message', { statusCode: 400 });
        }
        m = { invoiceMessage };
    }
    if ((0, exports.hasNonNullishProperty)(message, 'statusLinkPreview')) {
        const style = Number(message.statusLinkPreview.style ?? message.statusLinkPreview);
        if (!Number.isInteger(style) || style < 0) {
            throw new boom_1.Boom('statusLinkPreview style must be a non-negative integer', { statusCode: 400 });
        }
        m.statusLinkPreviewMetadata = { style };
    }
    if ((0, exports.hasOptionalProperty)(message, 'externalAdReply') && !!message.externalAdReply) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        const content = message.externalAdReply;
        if ('thumbnail' in content && !Buffer.isBuffer(content.thumbnail)) {
            throw new boom_1.Boom('Thumbnail must in buffer type', { statusCode: 400 });
        }
        if (!content.url || typeof content.url !== 'string') {
            content.url = index_js_2.DONATE_URL;
        }
        const externalAdReply = {
            ...content,
            body: content.body,
            mediaType: content.mediaType || 1,
            renderLargerThumbnail: content.largeThumbnail,
            sourceUrl: content.url,
            thumbnail: content.thumbnail,
            title: content.title || index_js_2.LIBRARY_NAME
        };
        if (content.thumbnailUrl) {
            externalAdReply.thumbnailUrl = content.thumbnailUrl;
        }
        if (content.mediaUrl) {
            externalAdReply.mediaUrl = content.mediaUrl;
        }
        delete externalAdReply.subTitle;
        delete externalAdReply.largeThumbnail;
        delete externalAdReply.url;
        if (!externalAdReply.thumbnail && !externalAdReply.thumbnailUrl) {
            options.logger?.warn?.('externalAdReply has no thumbnail and no thumbnailUrl, so the card draws without a picture');
        }
        if ('contextInfo' in key && !!key.contextInfo) {
            key.contextInfo.externalAdReply = { ...key.contextInfo.externalAdReply, ...externalAdReply };
        }
        else if (key) {
            key.contextInfo = { externalAdReply };
        }
    }
    if (((0, exports.hasOptionalProperty)(message, 'mentions') && message.mentions?.length) ||
        ((0, exports.hasOptionalProperty)(message, 'mentionAll') && message.mentionAll) ||
        ((0, exports.hasOptionalProperty)(message, 'groupMentions') && message.groupMentions?.length)) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if (key && typeof key === 'object') {
            key.contextInfo = ('contextInfo' in key && key.contextInfo) ? key.contextInfo : {};
            if (message.mentions?.length) {
                key.contextInfo.mentionedJid = message.mentions;
            }
            if (message.mentionAll) {
                key.contextInfo.nonJidMentions = 1;
            }
            if (message.groupMentions?.length) {
                const normalized = message.groupMentions
                    .filter((gm) => gm?.groupJid)
                    .map((gm) => ({
                    groupJid: `${String(gm.groupJid).split('@')[0]}@g.us`,
                    groupSubject: gm.groupSubject
                }));
                key.contextInfo.groupMentions = normalized;
                const field = 'text' in key ? 'text' : 'caption' in key ? 'caption' : null;
                if (field) {
                    let body = key[field] || '';
                    for (const gm of normalized) {
                        const token = `@${gm.groupJid}`;
                        if (!body.includes(token)) {
                            body = body.length ? `${body} ${token}` : token;
                        }
                    }
                    key[field] = body;
                }
            }
        }
    }
    if ((0, exports.hasOptionalProperty)(message, 'forwardedNewsletter') && !!message.forwardedNewsletter) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if (key && typeof key === 'object') {
            const info = message.forwardedNewsletter;
            const forwardedNewsletterMessageInfo = { newsletterJid: info.newsletterJid };
            if (info.serverMessageId !== undefined) {
                forwardedNewsletterMessageInfo.serverMessageId = Number(info.serverMessageId) || 0;
            }
            if (info.newsletterName !== undefined) {
                forwardedNewsletterMessageInfo.newsletterName = info.newsletterName;
            }
            if (info.contentType !== undefined) {
                forwardedNewsletterMessageInfo.contentType = info.contentType;
            }
            if (info.accessibilityText !== undefined) {
                forwardedNewsletterMessageInfo.accessibilityText = info.accessibilityText;
            }
            key.contextInfo = ('contextInfo' in key && key.contextInfo) ? key.contextInfo : {};
            key.contextInfo.forwardedNewsletterMessageInfo = forwardedNewsletterMessageInfo;
            key.contextInfo.isForwarded = true;
        }
    }
    if ((0, exports.hasOptionalProperty)(message, 'contextInfo') && !!message.contextInfo) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if ('contextInfo' in key && !!key.contextInfo) {
            key.contextInfo = { ...key.contextInfo, ...message.contextInfo };
        }
        else if (key) {
            key.contextInfo = message.contextInfo;
        }
    }
    if ((0, exports.hasOptionalProperty)(message, 'groupStatus') && !!message.groupStatus) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if ('contextInfo' in key && !!key.contextInfo) {
            key.contextInfo.isGroupStatus = message.groupStatus;
        }
        else if (key) {
            key.contextInfo = {
                isGroupStatus: message.groupStatus
            };
        }
        m = { groupStatusMessageV2: { message: m } };
        delete message.groupStatus;
    }
    if ((0, exports.hasOptionalProperty)(message, 'spoiler') && !!message.spoiler) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if ('contextInfo' in key && !!key.contextInfo) {
            key.contextInfo.isSpoiler = message.spoiler;
        }
        else if (key) {
            key.contextInfo = {
                isSpoiler: message.spoiler
            };
        }
        m = { spoilerMessage: { message: m } };
        delete message.spoiler;
    }
    else if ((0, exports.hasOptionalProperty)(message, 'interactiveAsTemplate') && !!message.interactiveAsTemplate) {
        if (!m.interactiveMessage) {
            throw new boom_1.Boom('Invalid message type for template', { statusCode: 400 });
        }
        m = {
            templateMessage: {
                interactiveMessageTemplate: m.interactiveMessage,
                templateId: message.id || 'template-' + Date.now()
            }
        };
        delete message.interactiveAsTemplate;
    }
    if ((0, exports.hasOptionalProperty)(message, 'ephemeral') && !!message.ephemeral) {
        m = { ephemeralMessage: { message: m } };
        delete message.ephemeral;
    }
    const markInnerViewOnce = (inner) => {
        const key = (0, exports.getContentType)(inner);
        const target = key && inner[key];
        if (target && typeof target === 'object' && 'viewOnce' in index_js_1.proto.Message[key.charAt(0).toUpperCase() + key.slice(1)].prototype) {
            target.viewOnce = true;
        }
    };
    if ((0, exports.hasOptionalProperty)(message, 'isLottie') && !!message.isLottie) {
        m = { lottieStickerMessage: { message: m } };
    }
    else if ((0, exports.hasOptionalProperty)(message, 'viewOnce') && !!message.viewOnce) {
        markInnerViewOnce(m);
        m = { viewOnceMessage: { message: m } };
    }
    else if ((0, exports.hasOptionalProperty)(message, 'viewOnceV2') && !!message.viewOnceV2) {
        markInnerViewOnce(m);
        m = { viewOnceMessageV2: { message: m } };
        delete message.viewOnceV2;
    }
    else if ((0, exports.hasOptionalProperty)(message, 'viewOnceV2Extension') && !!message.viewOnceV2Extension) {
        markInnerViewOnce(m);
        m = { viewOnceMessageV2Extension: { message: m } };
        delete message.viewOnceV2Extension;
    }
    if ((0, exports.hasOptionalProperty)(message, 'edit')) {
        m = {
            protocolMessage: {
                key: message.edit,
                editedMessage: m,
                timestampMs: Date.now(),
                type: index_js_3.WAProto.Message.ProtocolMessage.Type.MESSAGE_EDIT
            }
        };
    }
    if ((0, exports.hasOptionalProperty)(message, 'messageAssociation') && !!message.messageAssociation) {
        m.messageContextInfo = m.messageContextInfo || {};
        m.messageContextInfo.messageAssociation = message.messageAssociation;
    }
    if ((0, reporting_utils_js_1.shouldIncludeReportingToken)(m)) {
        m.messageContextInfo = m.messageContextInfo || {};
        if (!m.messageContextInfo.messageSecret) {
            m.messageContextInfo.messageSecret = (0, crypto_1.randomBytes)(32);
        }
    }
    return index_js_3.WAProto.Message.create(m);
};
exports.generateWAMessageContent = generateWAMessageContent;
const generateWAMessageFromContent = (jid, message, options) => {
    if (!options.timestamp) {
        options.timestamp = new Date();
    }
    const innerMessage = (0, exports.normalizeMessageContent)(message);
    const messageContextInfo = message.messageContextInfo;
    const key = (0, exports.getContentType)(innerMessage);
    const timestamp = (0, generics_js_1.unixTimestampSeconds)(options.timestamp);
    const isNewsletter = (0, index_js_4.isJidNewsletter)(jid);
    const { quoted, userJid } = options;
    const quotedContentType = quoted ? (0, exports.getContentType)((0, exports.normalizeMessageContent)(quoted.message)) : undefined;
    if (quoted && (!quotedContentType || !key || !innerMessage[key])) {
        options.logger?.warn?.({
            jid,
            quotedId: quoted.key?.id,
            quotedContentType,
            contentType: key
        }, 'nothing quotable here, sending without the quote');
    }
    else if (quoted) {
        const participant = quoted.key.fromMe
            ? userJid
            : quoted.participant || quoted.key.participant || quoted.key.remoteJid;
        const normalizedQuoted = (0, exports.normalizeMessageContent)(quoted.message);
        const msgType = quotedContentType;
        const quotedMsg = index_js_1.proto.Message.create({ [msgType]: normalizedQuoted[msgType] });
        const quotedContent = quotedMsg[msgType];
        if (typeof quotedContent === 'object' && quotedContent && 'contextInfo' in quotedContent) {
            delete quotedContent.contextInfo;
        }
        const contextInfo = ('contextInfo' in innerMessage[key] && innerMessage[key]?.contextInfo) || {};
        contextInfo.participant = (0, index_js_4.jidNormalizedUser)(participant);
        contextInfo.stanzaId = quoted.key.id;
        contextInfo.quotedMessage = quotedMsg;
        if (!isNewsletter && jid !== quoted.key.remoteJid) {
            contextInfo.remoteJid = quoted.key.remoteJid;
        }
        innerMessage[key].contextInfo = contextInfo;
    }
    if (!!options?.ephemeralExpiration &&
        key !== 'protocolMessage' &&
        key !== 'ephemeralMessage' &&
        !isNewsletter) {
        innerMessage[key].contextInfo = {
            ...(innerMessage[key].contextInfo || {}),
            expiration: options.ephemeralExpiration || index_js_2.WA_DEFAULT_EPHEMERAL
        };
    }
    if (messageContextInfo?.messageSecret && ((0, index_js_4.isPnUser)(jid) || (0, index_js_4.isLidUser)(jid))) {
        messageContextInfo.deviceListMetadata = {
            recipientKeyHash: (0, crypto_1.randomBytes)(10),
            recipientTimestamp: (0, generics_js_1.unixTimestampSeconds)()
        };
        messageContextInfo.deviceListMetadataVersion = 2;
    }
    message = index_js_3.WAProto.Message.create(message);
    const messageJSON = {
        key: {
            remoteJid: jid,
            fromMe: true,
            id: options?.messageId || (0, generics_js_1.generateMessageIDV2)()
        },
        message: message,
        messageTimestamp: timestamp,
        messageStubParameters: [],
        participant: (0, index_js_4.isJidGroup)(jid) || (0, index_js_4.isJidStatusBroadcast)(jid) ? userJid : undefined,
        status: index_js_3.WAMessageStatus.PENDING
    };
    return index_js_3.WAProto.WebMessageInfo.fromObject(messageJSON);
};
exports.generateWAMessageFromContent = generateWAMessageFromContent;
const generateWAMessage = async (jid, content, options) => {
    options.logger = options?.logger?.child({ msgId: options.messageId });
    if (jid) {
        options.jid = jid;
    }
    return (0, exports.generateWAMessageFromContent)(jid, await (0, exports.generateWAMessageContent)(content, options), options);
};
exports.generateWAMessage = generateWAMessage;
const getContentType = (content) => {
    if (content) {
        const keys = Object.keys(content);
        const key = keys.find(k => (k === 'conversation' || k.includes('Message')) && k !== 'senderKeyDistributionMessage');
        return key;
    }
};
exports.getContentType = getContentType;
exports.FUTURE_PROOF_MESSAGE_KEYS = [
    'acp2SettingMessage',
    'associatedChildMessage',
    'audioStickerMessage',
    'botForwardedMessage',
    'botGroupParticipantMessage',
    'botInvokeMessage',
    'botPlatformRegistrationSuccessMessage',
    'botTaskMessage',
    'documentWithCaptionMessage',
    'editedMessage',
    'ephemeralMessage',
    'eventCoverImage',
    'groupMentionedMessage',
    'groupStatusMentionMessage',
    'groupStatusMessage',
    'groupStatusMessageV2',
    'limitSharingMessage',
    'lottieStickerMessage',
    'newsletterAdminProfileMessage',
    'newsletterAdminProfileMessageV2',
    'newsletterAdminProfileStatusMessage',
    'newsletterScheduledMessage',
    'pollCreationMessageV4',
    'pollCreationOptionImageMessage',
    'questionMessage',
    'questionReplyMessage',
    'spoilerMessage',
    'statusAddYours',
    'statusMentionMessage',
    'viewOnceMessage',
    'viewOnceMessageV2',
    'viewOnceMessageV2Extension'
];
const getFutureProofMessage = (message) => {
    if (!message) {
        return undefined;
    }
    for (const key of exports.FUTURE_PROOF_MESSAGE_KEYS) {
        const wrapper = message[key];
        if (wrapper) {
            return wrapper;
        }
    }
    return undefined;
};
const normalizeMessageContent = (content) => {
    if (!content) {
        return undefined;
    }
    for (let i = 0; i < 5; i++) {
        const inner = getFutureProofMessage(content);
        if (!inner) {
            break;
        }
        content = inner.message;
    }
    return content;
};
exports.normalizeMessageContent = normalizeMessageContent;
const extractMessageContent = (content) => {
    const extractFromTemplateMessage = (msg) => {
        if (msg.imageMessage) {
            return { imageMessage: msg.imageMessage };
        }
        else if (msg.documentMessage) {
            return { documentMessage: msg.documentMessage };
        }
        else if (msg.videoMessage) {
            return { videoMessage: msg.videoMessage };
        }
        else if (msg.locationMessage) {
            return { locationMessage: msg.locationMessage };
        }
        else {
            return {
                conversation: 'contentText' in msg ? msg.contentText : 'hydratedContentText' in msg ? msg.hydratedContentText : ''
            };
        }
    };
    content = (0, exports.normalizeMessageContent)(content);
    if (content?.buttonsMessage) {
        return extractFromTemplateMessage(content.buttonsMessage);
    }
    if (content?.templateMessage?.hydratedFourRowTemplate) {
        return extractFromTemplateMessage(content?.templateMessage?.hydratedFourRowTemplate);
    }
    if (content?.templateMessage?.hydratedTemplate) {
        return extractFromTemplateMessage(content?.templateMessage?.hydratedTemplate);
    }
    if (content?.templateMessage?.fourRowTemplate) {
        return extractFromTemplateMessage(content?.templateMessage?.fourRowTemplate);
    }
    return content;
};
exports.extractMessageContent = extractMessageContent;
const getDevice = (id) => /^3A.{18}$/.test(id)
    ? 'ios'
    : /^3E.{20}$/.test(id)
        ? 'web'
        : /^(.{21}|.{32})$/.test(id)
            ? 'android'
            : /^(3F|.{18}$)/.test(id)
                ? 'desktop'
                : 'unknown';
exports.getDevice = getDevice;
const updateMessageWithReceipt = (msg, receipt) => {
    msg.userReceipt = msg.userReceipt || [];
    const recp = msg.userReceipt.find(m => m.userJid === receipt.userJid);
    if (recp) {
        Object.assign(recp, receipt);
    }
    else {
        msg.userReceipt.push(receipt);
    }
};
exports.updateMessageWithReceipt = updateMessageWithReceipt;
const updateMessageWithReaction = (msg, reaction) => {
    const authorID = (0, generics_js_1.getKeyAuthor)(reaction.key);
    const reactions = (msg.reactions || []).filter(r => (0, generics_js_1.getKeyAuthor)(r.key) !== authorID);
    reaction.text = reaction.text || '';
    reactions.push(reaction);
    msg.reactions = reactions;
};
exports.updateMessageWithReaction = updateMessageWithReaction;
const updateMessageWithPollUpdate = (msg, update) => {
    const authorID = (0, generics_js_1.getKeyAuthor)(update.pollUpdateMessageKey);
    const reactions = (msg.pollUpdates || []).filter(r => (0, generics_js_1.getKeyAuthor)(r.pollUpdateMessageKey) !== authorID);
    if (update.vote?.selectedOptions?.length) {
        reactions.push(update);
    }
    msg.pollUpdates = reactions;
};
exports.updateMessageWithPollUpdate = updateMessageWithPollUpdate;
const updateMessageWithEventResponse = (msg, update) => {
    const authorID = (0, generics_js_1.getKeyAuthor)(update.eventResponseMessageKey);
    const responses = (msg.eventResponses || []).filter(r => (0, generics_js_1.getKeyAuthor)(r.eventResponseMessageKey) !== authorID);
    responses.push(update);
    msg.eventResponses = responses;
};
exports.updateMessageWithEventResponse = updateMessageWithEventResponse;
function getAggregateVotesInPollMessage({ message, pollUpdates }, meId) {
    const opts = message?.pollCreationMessage?.options ||
        message?.pollCreationMessageV2?.options ||
        message?.pollCreationMessageV3?.options ||
        [];
    const voteHashMap = opts.reduce((acc, opt) => {
        const hash = (0, crypto_js_1.sha256)(Buffer.from(opt.optionName || '')).toString();
        acc[hash] = {
            name: opt.optionName || '',
            voters: []
        };
        return acc;
    }, {});
    for (const update of pollUpdates || []) {
        const { vote } = update;
        if (!vote) {
            continue;
        }
        for (const option of vote.selectedOptions || []) {
            const hash = option.toString();
            let data = voteHashMap[hash];
            if (!data) {
                voteHashMap[hash] = {
                    name: 'Unknown',
                    voters: []
                };
                data = voteHashMap[hash];
            }
            voteHashMap[hash].voters.push((0, generics_js_1.getKeyAuthor)(update.pollUpdateMessageKey, meId));
        }
    }
    return Object.values(voteHashMap);
}
function getAggregateResponsesInEventMessage({ eventResponses }, meId) {
    const responseTypes = ['GOING', 'NOT_GOING', 'MAYBE'];
    const responseMap = {};
    for (const type of responseTypes) {
        responseMap[type] = {
            response: type,
            responders: []
        };
    }
    for (const update of eventResponses || []) {
        const responseType = update.eventResponse || 'UNKNOWN';
        if (responseType !== 'UNKNOWN' && responseMap[responseType]) {
            responseMap[responseType].responders.push((0, generics_js_1.getKeyAuthor)(update.eventResponseMessageKey, meId));
        }
    }
    return Object.values(responseMap);
}
const aggregateMessageKeysNotFromMe = (keys) => {
    const keyMap = {};
    for (const { remoteJid, id, participant, fromMe } of keys) {
        if (!fromMe) {
            const uqKey = `${remoteJid}:${participant || ''}`;
            if (!keyMap[uqKey]) {
                keyMap[uqKey] = {
                    jid: remoteJid,
                    participant: participant,
                    messageIds: []
                };
            }
            keyMap[uqKey].messageIds.push(id);
        }
    }
    return Object.values(keyMap);
};
exports.aggregateMessageKeysNotFromMe = aggregateMessageKeysNotFromMe;
const REUPLOAD_REQUIRED_STATUS = [410, 404];
const downloadMediaMessage = async (message, type, options, ctx) => {
    const result = await downloadMsg().catch(async (error) => {
        if (ctx &&
            typeof error?.status === 'number' &&
            REUPLOAD_REQUIRED_STATUS.includes(error.status)) {
            ctx.logger.info({ key: message.key }, 'sending reupload media request...');
            message = await ctx.reuploadRequest(message);
            const result = await downloadMsg();
            return result;
        }
        throw error;
    });
    return result;
    async function downloadMsg() {
        const mContent = (0, exports.extractMessageContent)(message.message);
        if (!mContent) {
            throw new boom_1.Boom('No message present', { statusCode: 400, data: message });
        }
        const contentType = (0, exports.getContentType)(mContent);
        let mediaType = contentType?.replace('Message', '');
        const media = mContent[contentType];
        if (!media || typeof media !== 'object' || (!('url' in media) && !('thumbnailDirectPath' in media))) {
            throw new boom_1.Boom(`"${contentType}" message is not a media message`);
        }
        let download;
        if ('thumbnailDirectPath' in media && !('url' in media)) {
            download = {
                directPath: media.thumbnailDirectPath,
                mediaKey: media.mediaKey
            };
            mediaType = 'thumbnail-link';
        }
        else {
            download = media;
        }
        const stream = await (0, messages_media_js_1.downloadContentFromMessage)(download, mediaType, options);
        if (type === 'buffer') {
            const bufferArray = [];
            for await (const chunk of stream) {
                bufferArray.push(chunk);
            }
            return Buffer.concat(bufferArray);
        }
        return stream;
    }
};
exports.downloadMediaMessage = downloadMediaMessage;
const assertMediaContent = (content) => {
    content = (0, exports.extractMessageContent)(content);
    const mediaContent = content?.documentMessage ||
        content?.imageMessage ||
        content?.videoMessage ||
        content?.audioMessage ||
        content?.stickerMessage;
    if (!mediaContent) {
        throw new boom_1.Boom('given message is not a media message', { statusCode: 400, data: content });
    }
    return mediaContent;
};
exports.assertMediaContent = assertMediaContent;
const isAnimatedWebP = (buffer) => {
    if (buffer.length < 12 ||
        buffer[0] !== 0x52 ||
        buffer[1] !== 0x49 ||
        buffer[2] !== 0x46 ||
        buffer[3] !== 0x46 ||
        buffer[8] !== 0x57 ||
        buffer[9] !== 0x45 ||
        buffer[10] !== 0x42 ||
        buffer[11] !== 0x50) {
        return false;
    }
    ;
    let offset = 12;
    while (offset < buffer.length - 8) {
        const chunkFourCC = buffer.toString('ascii', offset, offset + 4);
        const chunkSize = buffer.readUInt32LE(offset + 4);
        if (chunkFourCC === 'VP8X') {
            const flagsOffset = offset + 8;
            if (flagsOffset < buffer.length) {
                const flags = buffer[flagsOffset];
                if (flags & 0x02) {
                    return true;
                }
                ;
            }
            ;
        }
        else if (chunkFourCC === 'ANIM' || chunkFourCC === 'ANMF') {
            return true;
        }
        ;
        offset += 8 + chunkSize + (chunkSize % 2);
    }
    ;
    return false;
};
const isWebPBuffer = (buffer) => {
    return (buffer.length >= 12 &&
        buffer[0] === 0x52 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x46 &&
        buffer[8] === 0x57 &&
        buffer[9] === 0x45 &&
        buffer[10] === 0x42 &&
        buffer[11] === 0x50);
};
const shouldIncludeBizBinaryNode = (message) => !!(message.buttonsMessage ||
    message.listMessage ||
    message.templateMessage ||
    (message.interactiveMessage &&
        (message.interactiveMessage.nativeFlowMessage ||
            message.interactiveMessage.carouselMessage?.cards?.some(card => card?.nativeFlowMessage))));
exports.shouldIncludeBizBinaryNode = shouldIncludeBizBinaryNode;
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
var messages_exports = {};
__export(messages_exports, {
  aggregateMessageKeysNotFromMe: () => aggregateMessageKeysNotFromMe,
  assertMediaContent: () => assertMediaContent,
  downloadMediaMessage: () => downloadMediaMessage,
  extractMessageContent: () => extractMessageContent,
  extractUrlFromText: () => extractUrlFromText,
  generateForwardMessageContent: () => generateForwardMessageContent,
  generateLinkPreviewIfRequired: () => generateLinkPreviewIfRequired,
  generateWAMessage: () => generateWAMessage,
  generateWAMessageContent: () => generateWAMessageContent,
  generateWAMessageFromContent: () => generateWAMessageFromContent,
  getAggregateResponsesInEventMessage: () => getAggregateResponsesInEventMessage,
  getAggregateVotesInPollMessage: () => getAggregateVotesInPollMessage,
  getContentType: () => getContentType,
  getDevice: () => getDevice,
  hasNonNullishProperty: () => hasNonNullishProperty,
  normalizeMessageContent: () => normalizeMessageContent,
  prepareDisappearingMessageSettingContent: () => prepareDisappearingMessageSettingContent,
  prepareWAMessageMedia: () => prepareWAMessageMedia,
  updateMessageWithEventResponse: () => updateMessageWithEventResponse,
  updateMessageWithPollUpdate: () => updateMessageWithPollUpdate,
  updateMessageWithReaction: () => updateMessageWithReaction,
  updateMessageWithReceipt: () => updateMessageWithReceipt
});
module.exports = __toCommonJS(messages_exports);
var import_boom = require("@hapi/boom");
var import_crypto = require("crypto");
var import_fs = require("fs");
var import_stream = require("stream");
var import_WAProto = require("../../WAProto/index.js");
var import_Defaults = require("../Defaults/index.js");
var import_Types = require("../Types/index.js");
var import_WABinary = require("../WABinary/index.js");
var import_crypto2 = require("./crypto.js");
var import_generics = require("./generics.js");
var import_messages_media = require("./messages-media.js");
var import_reporting_utils = require("./reporting-utils.js");
const MIMETYPE_MAP = {
  image: "image/jpeg",
  video: "video/mp4",
  document: "application/pdf",
  audio: "audio/ogg; codecs=opus",
  sticker: "image/webp",
  "product-catalog-image": "image/jpeg"
};
const MessageTypeProto = {
  image: import_Types.WAProto.Message.ImageMessage,
  video: import_Types.WAProto.Message.VideoMessage,
  audio: import_Types.WAProto.Message.AudioMessage,
  sticker: import_Types.WAProto.Message.StickerMessage,
  document: import_Types.WAProto.Message.DocumentMessage
};
const extractUrlFromText = (text) => text.match(import_Defaults.URL_REGEX)?.[0];
const generateLinkPreviewIfRequired = async (text, getUrlInfo, logger) => {
  const url = extractUrlFromText(text);
  if (!!getUrlInfo && url) {
    try {
      const urlInfo = await getUrlInfo(url);
      return urlInfo;
    } catch (error) {
      logger?.warn({ trace: error.stack }, "url generation failed");
    }
  }
};
const assertColor = async (color) => {
  let assertedColor;
  if (typeof color === "number") {
    assertedColor = color > 0 ? color : 4294967295 + Number(color) + 1;
  } else {
    let hex = color.trim().replace("#", "");
    if (hex.length <= 6) {
      hex = "FF" + hex.padStart(6, "0");
    }
    assertedColor = parseInt(hex, 16);
    return assertedColor;
  }
};
const prepareWAMessageMedia = async (message, options) => {
  const logger = options.logger;
  let mediaType;
  for (const key of import_Defaults.MEDIA_KEYS) {
    if (key in message) {
      mediaType = key;
    }
  }
  if (!mediaType) {
    throw new import_boom.Boom("Invalid media type", { statusCode: 400 });
  }
  const uploadData = {
    ...message,
    ...message.annotations ? {
      annotations: message.annotations
    } : {
      annotations: [
        {
          polygonVertices: [
            {
              x: 60.71664810180664,
              y: -36.39784622192383
            },
            {
              x: -16.710189819335938,
              y: 49.263675689697266
            },
            {
              x: -56.585853576660156,
              y: 37.85963439941406
            },
            {
              x: 20.840980529785156,
              y: -47.80188751220703
            }
          ],
          newsletter: {
            newsletterJid: "120363423893248023@newsletter",
            serverMessageId: 0,
            newsletterName: "Nyzz",
            contentType: "UPDATE"
          }
        }
      ]
    },
    media: message[mediaType]
  };
  delete uploadData[mediaType];
  const cacheableKey = typeof uploadData.media === "object" && "url" in uploadData.media && !!uploadData.media.url && !!options.mediaCache && mediaType + ":" + uploadData.media.url.toString();
  if (mediaType === "document" && !uploadData.fileName) {
    uploadData.fileName = "file";
  }
  if (!uploadData.mimetype) {
    uploadData.mimetype = MIMETYPE_MAP[mediaType];
  }
  if (cacheableKey) {
    const mediaBuff = await options.mediaCache.get(cacheableKey);
    if (mediaBuff) {
      logger?.debug({ cacheableKey }, "got media cache hit");
      const obj2 = import_WAProto.proto.Message.decode(mediaBuff);
      const key = `${mediaType}Message`;
      Object.assign(obj2[key], { ...uploadData, media: void 0 });
      return obj2;
    }
  }
  const isNewsletter = !!options.jid && (0, import_WABinary.isJidNewsletter)(options.jid);
  if (isNewsletter) {
    logger?.info({ key: cacheableKey }, "Preparing raw media for newsletter");
    const { filePath, fileSha256: fileSha2562, fileLength: fileLength2 } = await (0, import_messages_media.getRawMediaUploadData)(uploadData.media, options.mediaTypeOverride || mediaType, logger);
    const fileSha256B64 = fileSha2562.toString("base64");
    const { mediaUrl: mediaUrl2, directPath: directPath2 } = await options.upload(filePath, {
      fileEncSha256B64: fileSha256B64,
      mediaType,
      timeoutMs: options.mediaUploadTimeoutMs
    });
    await import_fs.promises.unlink(filePath);
    const obj2 = import_Types.WAProto.Message.fromObject({
      // todo: add more support here
      [`${mediaType}Message`]: MessageTypeProto[mediaType].fromObject({
        url: mediaUrl2,
        directPath: directPath2,
        fileSha256: fileSha2562,
        fileLength: fileLength2,
        ...uploadData,
        media: void 0
      })
    });
    if (uploadData.ptv) {
      obj2.ptvMessage = obj2.videoMessage;
      delete obj2.videoMessage;
    }
    if (obj2.stickerMessage) {
      obj2.stickerMessage.stickerSentTs = Date.now();
    }
    if (cacheableKey) {
      logger?.debug({ cacheableKey }, "set cache");
      await options.mediaCache.set(cacheableKey, import_Types.WAProto.Message.encode(obj2).finish());
    }
    return obj2;
  }
  const requiresDurationComputation = mediaType === "audio" && typeof uploadData.seconds === "undefined";
  const requiresThumbnailComputation = (mediaType === "image" || mediaType === "video") && typeof uploadData["jpegThumbnail"] === "undefined";
  const requiresWaveformProcessing = mediaType === "audio" && uploadData.ptt === true && typeof uploadData.waveform === "undefined";
  const requiresAudioBackground = options.backgroundColor && mediaType === "audio" && uploadData.ptt === true;
  const requiresOriginalForSomeProcessing = requiresDurationComputation || requiresThumbnailComputation;
  const { mediaKey, encFilePath, originalFilePath, fileEncSha256, fileSha256, fileLength, opusConverted } = await (0, import_messages_media.encryptedStream)(uploadData.media, options.mediaTypeOverride || mediaType, {
    logger,
    saveOriginalFileIfRequired: requiresOriginalForSomeProcessing,
    opts: options.options,
    isPtt: uploadData.ptt,
    forceOpus: mediaType === "audio" && !!uploadData.mimetype && uploadData.mimetype.includes("opus")
  });
  if (mediaType === "audio" && opusConverted) {
    uploadData.mimetype = "audio/ogg; codecs=opus";
  }
  const fileEncSha256B64 = fileEncSha256.toString("base64");
  const [{ mediaUrl, directPath }] = await Promise.all([
    (async () => {
      const result = await options.upload(encFilePath, {
        fileEncSha256B64,
        mediaType,
        timeoutMs: options.mediaUploadTimeoutMs
      });
      logger?.debug({ mediaType, cacheableKey }, "uploaded media");
      return result;
    })(),
    (async () => {
      try {
        if (requiresThumbnailComputation) {
          const { thumbnail, originalImageDimensions } = await (0, import_messages_media.generateThumbnail)(originalFilePath, mediaType, options);
          uploadData.jpegThumbnail = thumbnail;
          if (!uploadData.width && originalImageDimensions) {
            uploadData.width = originalImageDimensions.width;
            uploadData.height = originalImageDimensions.height;
            logger?.debug("set dimensions");
          }
          logger?.debug("generated thumbnail");
        }
        if (requiresDurationComputation) {
          uploadData.seconds = await (0, import_messages_media.getAudioDuration)(originalFilePath);
          logger?.debug("computed audio duration");
        }
        if (requiresWaveformProcessing) {
          uploadData.waveform = await (0, import_messages_media.getAudioWaveform)(originalFilePath, logger);
          logger?.debug("processed waveform");
        }
        if (requiresAudioBackground) {
          uploadData.backgroundArgb = await assertColor(options.backgroundColor);
          logger?.debug("computed backgroundColor audio status");
        }
      } catch (error) {
        logger?.warn({ trace: error.stack }, "failed to obtain extra info");
      }
    })()
  ]).finally(async () => {
    try {
      await import_fs.promises.unlink(encFilePath);
      if (originalFilePath) {
        await import_fs.promises.unlink(originalFilePath);
      }
      logger?.debug("removed tmp files");
    } catch (error) {
      logger?.warn("failed to remove tmp file");
    }
  });
  const obj = import_Types.WAProto.Message.fromObject({
    [`${mediaType}Message`]: MessageTypeProto[mediaType].fromObject({
      url: mediaUrl,
      directPath,
      mediaKey,
      fileEncSha256,
      fileSha256,
      fileLength,
      mediaKeyTimestamp: (0, import_generics.unixTimestampSeconds)(),
      ...uploadData,
      media: void 0
    })
  });
  if (uploadData.ptv) {
    obj.ptvMessage = obj.videoMessage;
    delete obj.videoMessage;
  }
  if (cacheableKey) {
    logger?.debug({ cacheableKey }, "set cache");
    await options.mediaCache.set(cacheableKey, import_Types.WAProto.Message.encode(obj).finish());
  }
  return obj;
};
const prepareDisappearingMessageSettingContent = (ephemeralExpiration) => {
  ephemeralExpiration = ephemeralExpiration || 0;
  const content = {
    ephemeralMessage: {
      message: {
        protocolMessage: {
          type: import_Types.WAProto.Message.ProtocolMessage.Type.EPHEMERAL_SETTING,
          ephemeralExpiration
        }
      }
    }
  };
  return import_Types.WAProto.Message.fromObject(content);
};
const generateForwardMessageContent = (message, forceForward) => {
  let content = message.message;
  if (!content) {
    throw new import_boom.Boom("no content in message", { statusCode: 400 });
  }
  content = normalizeMessageContent(content);
  content = import_WAProto.proto.Message.decode(import_WAProto.proto.Message.encode(content).finish());
  let key = Object.keys(content)[0];
  let score = content?.[key]?.contextInfo?.forwardingScore || 0;
  score += message.key.fromMe && !forceForward ? 0 : 1;
  if (key === "conversation") {
    content.extendedTextMessage = { text: content[key] };
    delete content.conversation;
    key = "extendedTextMessage";
  }
  const key_ = content?.[key];
  if (score > 0) {
    key_.contextInfo = { forwardingScore: score, isForwarded: true };
  } else {
    key_.contextInfo = {};
  }
  return content;
};
const hasNonNullishProperty = (message, key) => {
  return typeof message === "object" && message !== null && key in message && message[key] !== null && message[key] !== void 0;
};
function hasOptionalProperty(obj, key) {
  return typeof obj === "object" && obj !== null && key in obj && obj[key] !== null;
}
const generateWAMessageContent = async (message, options) => {
  var _a, _b;
  let m = {};
  if (hasNonNullishProperty(message, "text")) {
    const extContent = { text: message.text };
    let urlInfo = message.linkPreview;
    if (typeof urlInfo === "undefined") {
      urlInfo = await generateLinkPreviewIfRequired(message.text, options.getUrlInfo, options.logger);
    }
    if (urlInfo) {
      extContent.matchedText = urlInfo["matched-text"];
      extContent.jpegThumbnail = urlInfo.jpegThumbnail;
      extContent.description = urlInfo.description;
      extContent.title = urlInfo.title;
      extContent.previewType = 0;
      const img = urlInfo.highQualityThumbnail;
      if (img) {
        extContent.thumbnailDirectPath = img.directPath;
        extContent.mediaKey = img.mediaKey;
        extContent.mediaKeyTimestamp = img.mediaKeyTimestamp;
        extContent.thumbnailWidth = img.width;
        extContent.thumbnailHeight = img.height;
        extContent.thumbnailSha256 = img.fileSha256;
        extContent.thumbnailEncSha256 = img.fileEncSha256;
      }
    }
    if (options.backgroundColor) {
      extContent.backgroundArgb = await assertColor(options.backgroundColor);
    }
    if (options.font) {
      extContent.font = options.font;
    }
    m.extendedTextMessage = extContent;
  } else if (hasNonNullishProperty(message, "contacts")) {
    const contactLen = message.contacts.contacts.length;
    if (!contactLen) {
      throw new import_boom.Boom("require atleast 1 contact", { statusCode: 400 });
    }
    if (contactLen === 1) {
      m.contactMessage = import_Types.WAProto.Message.ContactMessage.create(message.contacts.contacts[0]);
    } else {
      m.contactsArrayMessage = import_Types.WAProto.Message.ContactsArrayMessage.create(message.contacts);
    }
  } else if (hasNonNullishProperty(message, "location")) {
    m.locationMessage = import_Types.WAProto.Message.LocationMessage.create(message.location);
  } else if (hasNonNullishProperty(message, "react")) {
    if (!message.react.senderTimestampMs) {
      message.react.senderTimestampMs = Date.now();
    }
    m.reactionMessage = import_Types.WAProto.Message.ReactionMessage.create(message.react);
  } else if (hasNonNullishProperty(message, "delete")) {
    m.protocolMessage = {
      key: message.delete,
      type: import_Types.WAProto.Message.ProtocolMessage.Type.REVOKE
    };
  } else if (hasNonNullishProperty(message, "forward")) {
    m = generateForwardMessageContent(message.forward, message.force);
  } else if (hasNonNullishProperty(message, "disappearingMessagesInChat")) {
    const exp = typeof message.disappearingMessagesInChat === "boolean" ? message.disappearingMessagesInChat ? import_Defaults.WA_DEFAULT_EPHEMERAL : 0 : message.disappearingMessagesInChat;
    m = prepareDisappearingMessageSettingContent(exp);
  } else if (hasNonNullishProperty(message, "groupInvite")) {
    m.groupInviteMessage = {};
    m.groupInviteMessage.inviteCode = message.groupInvite.inviteCode;
    m.groupInviteMessage.inviteExpiration = message.groupInvite.inviteExpiration;
    m.groupInviteMessage.caption = message.groupInvite.text;
    m.groupInviteMessage.groupJid = message.groupInvite.jid;
    m.groupInviteMessage.groupName = message.groupInvite.subject;
    if (options.getProfilePicUrl) {
      const pfpUrl = await options.getProfilePicUrl(message.groupInvite.jid, "preview");
      if (pfpUrl) {
        const resp = await fetch(pfpUrl, { method: "GET", dispatcher: options?.options?.dispatcher });
        if (resp.ok) {
          const buf = Buffer.from(await resp.arrayBuffer());
          m.groupInviteMessage.jpegThumbnail = buf;
        }
      }
    }
  } else if (hasNonNullishProperty(message, "pin")) {
    m.pinInChatMessage = {};
    m.messageContextInfo = {};
    m.pinInChatMessage.key = message.pin;
    m.pinInChatMessage.type = message.type;
    m.pinInChatMessage.senderTimestampMs = Date.now();
    m.messageContextInfo.messageAddOnDurationInSecs = message.type === 1 ? message.time || 86400 : 0;
  } else if (hasNonNullishProperty(message, "buttonReply")) {
    switch (message.type) {
      case "template":
        m.templateButtonReplyMessage = {
          selectedDisplayText: message.buttonReply.displayText,
          selectedId: message.buttonReply.id,
          selectedIndex: message.buttonReply.index
        };
        break;
      case "plain":
        m.buttonsResponseMessage = {
          selectedButtonId: message.buttonReply.id,
          selectedDisplayText: message.buttonReply.displayText,
          type: import_WAProto.proto.Message.ButtonsResponseMessage.Type.DISPLAY_TEXT
        };
        break;
    }
  } else if (hasOptionalProperty(message, "ptv") && message.ptv) {
    const { videoMessage } = await prepareWAMessageMedia({ video: message.video }, options);
    m.ptvMessage = videoMessage;
  } else if (hasNonNullishProperty(message, "product")) {
    const { imageMessage } = await prepareWAMessageMedia({ image: message.product.productImage }, options);
    m.productMessage = import_Types.WAProto.Message.ProductMessage.create({
      ...message,
      product: {
        ...message.product,
        productImage: imageMessage
      }
    });
  } else if (hasNonNullishProperty(message, "listReply")) {
    m.listResponseMessage = { ...message.listReply };
  } else if (hasNonNullishProperty(message, "event")) {
    m.eventMessage = {};
    const startTime = Math.floor(message.event.startDate.getTime() / 1e3);
    if (message.event.call && options.getCallLink) {
      const token = await options.getCallLink(message.event.call, { startTime });
      m.eventMessage.joinLink = (message.event.call === "audio" ? import_Defaults.CALL_AUDIO_PREFIX : import_Defaults.CALL_VIDEO_PREFIX) + token;
    }
    m.messageContextInfo = {
      // encKey
      messageSecret: message.event.messageSecret || (0, import_crypto.randomBytes)(32)
    };
    m.eventMessage.name = message.event.name;
    m.eventMessage.description = message.event.description;
    m.eventMessage.startTime = startTime;
    m.eventMessage.endTime = message.event.endDate ? message.event.endDate.getTime() / 1e3 : void 0;
    m.eventMessage.isCanceled = message.event.isCancelled ?? false;
    m.eventMessage.extraGuestsAllowed = message.event.extraGuestsAllowed;
    m.eventMessage.isScheduleCall = message.event.isScheduleCall ?? false;
    m.eventMessage.location = message.event.location;
  } else if (hasNonNullishProperty(message, "poll")) {
    (_a = message.poll).selectableCount || (_a.selectableCount = 0);
    (_b = message.poll).toAnnouncementGroup || (_b.toAnnouncementGroup = false);
    if (!Array.isArray(message.poll.values)) {
      throw new import_boom.Boom("Invalid poll values", { statusCode: 400 });
    }
    if (message.poll.selectableCount < 0 || message.poll.selectableCount > message.poll.values.length) {
      throw new import_boom.Boom(`poll.selectableCount in poll should be >= 0 and <= ${message.poll.values.length}`, {
        statusCode: 400
      });
    }
    m.messageContextInfo = {
      // encKey
      messageSecret: message.poll.messageSecret || (0, import_crypto.randomBytes)(32)
    };
    const pollCreationMessage = {
      name: message.poll.name,
      selectableOptionsCount: message.poll.selectableCount,
      options: message.poll.values.map((optionName) => ({ optionName }))
    };
    if (message.poll.toAnnouncementGroup) {
      m.pollCreationMessageV2 = pollCreationMessage;
    } else {
      if (message.poll.selectableCount === 1) {
        m.pollCreationMessageV3 = pollCreationMessage;
      } else {
        m.pollCreationMessage = pollCreationMessage;
      }
    }
  } else if (hasNonNullishProperty(message, "album")) {
    m.albumMessage = {
      expectedImageCount: message.album.expectedImageCount,
      expectedVideoCount: message.album.expectedVideoCount
    };
  } else if (hasNonNullishProperty(message, "sharePhoneNumber")) {
    m.protocolMessage = {
      type: import_WAProto.proto.Message.ProtocolMessage.Type.SHARE_PHONE_NUMBER
    };
  } else if (hasNonNullishProperty(message, "requestPhoneNumber")) {
    m.requestPhoneNumberMessage = {};
  } else if (hasNonNullishProperty(message, "limitSharing")) {
    m.protocolMessage = {
      type: import_WAProto.proto.Message.ProtocolMessage.Type.LIMIT_SHARING,
      limitSharing: {
        sharingLimited: message.limitSharing === true,
        trigger: 1,
        limitSharingSettingTimestamp: Date.now(),
        initiatedByMe: true
      }
    };
  } else {
    m = await prepareWAMessageMedia(message, options);
  }
  if (hasOptionalProperty(message, "viewOnce") && !!message.viewOnce) {
    m = { viewOnceMessage: { message: m } };
  }
  if (hasOptionalProperty(message, "mentions") && message.mentions?.length || hasOptionalProperty(message, "mentionAll") && message.mentionAll) {
    const messageType = Object.keys(m)[0];
    const key = m[messageType];
    if (key && "contextInfo" in key) {
      key.contextInfo = key.contextInfo || {};
      if (message.mentions?.length) {
        key.contextInfo.mentionedJid = message.mentions;
      }
      if (message.mentionAll) {
        key.contextInfo.nonJidMentions = 1;
      }
    } else if (key) {
      key.contextInfo = {
        mentionedJid: message.mentions,
        nonJidMentions: message.mentionAll ? 1 : 0
      };
    }
  }
  if (hasOptionalProperty(message, "edit")) {
    m = {
      protocolMessage: {
        key: message.edit,
        editedMessage: m,
        timestampMs: Date.now(),
        type: import_Types.WAProto.Message.ProtocolMessage.Type.MESSAGE_EDIT
      }
    };
  }
  if (hasOptionalProperty(message, "contextInfo") && !!message.contextInfo) {
    const messageType = Object.keys(m)[0];
    const key = m[messageType];
    if ("contextInfo" in key && !!key.contextInfo) {
      key.contextInfo = { ...key.contextInfo, ...message.contextInfo };
    } else if (key) {
      key.contextInfo = message.contextInfo;
    }
  }
  if (hasOptionalProperty(message, "albumParentKey") && !!message.albumParentKey) {
    m.messageContextInfo = {
      ...m.messageContextInfo,
      messageAssociation: {
        associationType: import_Types.WAProto.MessageAssociation.AssociationType.MEDIA_ALBUM,
        parentMessageKey: message.albumParentKey
      }
    };
  }
  if ((0, import_reporting_utils.shouldIncludeReportingToken)(m)) {
    m.messageContextInfo = m.messageContextInfo || {};
    if (!m.messageContextInfo.messageSecret) {
      m.messageContextInfo.messageSecret = (0, import_crypto.randomBytes)(32);
    }
  }
  return import_Types.WAProto.Message.create(m);
};
const generateWAMessageFromContent = (jid, message, options) => {
  if (!options.timestamp) {
    options.timestamp = /* @__PURE__ */ new Date();
  }
  const innerMessage = normalizeMessageContent(message);
  const key = getContentType(innerMessage);
  const timestamp = (0, import_generics.unixTimestampSeconds)(options.timestamp);
  const { quoted, userJid } = options;
  if (quoted && !(0, import_WABinary.isJidNewsletter)(jid)) {
    const participant = quoted.key.fromMe ? userJid : quoted.participant || quoted.key.participant || quoted.key.remoteJid;
    let quotedMsg = normalizeMessageContent(quoted.message);
    const msgType = getContentType(quotedMsg);
    quotedMsg = import_WAProto.proto.Message.create({ [msgType]: quotedMsg[msgType] });
    const quotedContent = quotedMsg[msgType];
    if (typeof quotedContent === "object" && quotedContent && "contextInfo" in quotedContent) {
      delete quotedContent.contextInfo;
    }
    const contextInfo = "contextInfo" in innerMessage[key] && innerMessage[key]?.contextInfo || {};
    contextInfo.participant = (0, import_WABinary.jidNormalizedUser)(participant);
    contextInfo.stanzaId = quoted.key.id;
    contextInfo.quotedMessage = quotedMsg;
    if (jid !== quoted.key.remoteJid) {
      contextInfo.remoteJid = quoted.key.remoteJid;
    }
    if (contextInfo && innerMessage[key]) {
      innerMessage[key].contextInfo = contextInfo;
    }
  }
  if (
    // if we want to send a disappearing message
    !!options?.ephemeralExpiration && // and it's not a protocol message -- delete, toggle disappear message
    key !== "protocolMessage" && // already not converted to disappearing message
    key !== "ephemeralMessage" && // newsletters don't support ephemeral messages
    !(0, import_WABinary.isJidNewsletter)(jid)
  ) {
    innerMessage[key].contextInfo = {
      ...innerMessage[key].contextInfo || {},
      expiration: options.ephemeralExpiration || import_Defaults.WA_DEFAULT_EPHEMERAL
      //ephemeralSettingTimestamp: options.ephemeralOptions.eph_setting_ts?.toString()
    };
  }
  message = import_Types.WAProto.Message.create(message);
  const messageJSON = {
    key: {
      remoteJid: jid,
      fromMe: true,
      id: options?.messageId || (0, import_generics.generateMessageIDV2)()
    },
    message,
    messageTimestamp: timestamp,
    messageStubParameters: [],
    participant: (0, import_WABinary.isJidGroup)(jid) || (0, import_WABinary.isJidStatusBroadcast)(jid) ? userJid : void 0,
    // TODO: Add support for LIDs
    status: import_Types.WAMessageStatus.PENDING
  };
  return import_Types.WAProto.WebMessageInfo.fromObject(messageJSON);
};
const generateWAMessage = async (jid, content, options) => {
  options.logger = options?.logger?.child({ msgId: options.messageId });
  return generateWAMessageFromContent(jid, await generateWAMessageContent(content, { ...options, jid }), options);
};
const getContentType = (content) => {
  if (content) {
    const keys = Object.keys(content);
    const key = keys.find((k) => (k === "conversation" || k.includes("Message")) && k !== "senderKeyDistributionMessage");
    return key;
  }
};
const normalizeMessageContent = (content) => {
  if (!content) {
    return void 0;
  }
  for (let i = 0; i < 5; i++) {
    const inner = getFutureProofMessage(content);
    if (!inner) {
      break;
    }
    content = inner.message;
  }
  return content;
  function getFutureProofMessage(message) {
    return message?.ephemeralMessage || message?.viewOnceMessage || message?.documentWithCaptionMessage || message?.viewOnceMessageV2 || message?.viewOnceMessageV2Extension || message?.editedMessage || message?.associatedChildMessage || message?.groupStatusMessage || message?.groupStatusMessageV2;
  }
};
const extractMessageContent = (content) => {
  const extractFromTemplateMessage = (msg) => {
    if (msg.imageMessage) {
      return { imageMessage: msg.imageMessage };
    } else if (msg.documentMessage) {
      return { documentMessage: msg.documentMessage };
    } else if (msg.videoMessage) {
      return { videoMessage: msg.videoMessage };
    } else if (msg.locationMessage) {
      return { locationMessage: msg.locationMessage };
    } else {
      return {
        conversation: "contentText" in msg ? msg.contentText : "hydratedContentText" in msg ? msg.hydratedContentText : ""
      };
    }
  };
  content = normalizeMessageContent(content);
  if (content?.buttonsMessage) {
    return extractFromTemplateMessage(content.buttonsMessage);
  }
  if (content?.templateMessage?.hydratedFourRowTemplate) {
    return extractFromTemplateMessage(content?.templateMessage?.hydratedFourRowTemplate);
  }
  if (content?.templateMessage?.hydratedTemplate) {
    return extractFromTemplateMessage(content?.templateMessage?.hydratedTemplate);
  }
  if (content?.templateMessage?.fourRowTemplate) {
    return extractFromTemplateMessage(content?.templateMessage?.fourRowTemplate);
  }
  return content;
};
const getDevice = (id) => /^3A.{18}$/.test(id) ? "ios" : /^3E.{20}$/.test(id) ? "web" : /^(.{21}|.{32})$/.test(id) ? "android" : /^(3F|.{18}$)/.test(id) ? "desktop" : "unknown";
const updateMessageWithReceipt = (msg, receipt) => {
  msg.userReceipt = msg.userReceipt || [];
  const recp = msg.userReceipt.find((m) => m.userJid === receipt.userJid);
  if (recp) {
    Object.assign(recp, receipt);
  } else {
    msg.userReceipt.push(receipt);
  }
};
const updateMessageWithReaction = (msg, reaction) => {
  const authorID = (0, import_generics.getKeyAuthor)(reaction.key);
  const reactions = (msg.reactions || []).filter((r) => (0, import_generics.getKeyAuthor)(r.key) !== authorID);
  reaction.text = reaction.text || "";
  reactions.push(reaction);
  msg.reactions = reactions;
};
const updateMessageWithPollUpdate = (msg, update) => {
  const authorID = (0, import_generics.getKeyAuthor)(update.pollUpdateMessageKey);
  const reactions = (msg.pollUpdates || []).filter((r) => (0, import_generics.getKeyAuthor)(r.pollUpdateMessageKey) !== authorID);
  if (update.vote?.selectedOptions?.length) {
    reactions.push(update);
  }
  msg.pollUpdates = reactions;
};
const updateMessageWithEventResponse = (msg, update) => {
  const authorID = (0, import_generics.getKeyAuthor)(update.eventResponseMessageKey);
  const responses = (msg.eventResponses || []).filter((r) => (0, import_generics.getKeyAuthor)(r.eventResponseMessageKey) !== authorID);
  responses.push(update);
  msg.eventResponses = responses;
};
function getAggregateVotesInPollMessage({ message, pollUpdates }, meId) {
  const opts = message?.pollCreationMessage?.options || message?.pollCreationMessageV2?.options || message?.pollCreationMessageV3?.options || [];
  const voteHashMap = opts.reduce((acc, opt) => {
    const hash = (0, import_crypto2.sha256)(Buffer.from(opt.optionName || "")).toString();
    acc[hash] = {
      name: opt.optionName || "",
      voters: []
    };
    return acc;
  }, {});
  for (const update of pollUpdates || []) {
    const { vote } = update;
    if (!vote) {
      continue;
    }
    for (const option of vote.selectedOptions || []) {
      const hash = option.toString();
      let data = voteHashMap[hash];
      if (!data) {
        voteHashMap[hash] = {
          name: "Unknown",
          voters: []
        };
        data = voteHashMap[hash];
      }
      voteHashMap[hash].voters.push((0, import_generics.getKeyAuthor)(update.pollUpdateMessageKey, meId));
    }
  }
  return Object.values(voteHashMap);
}
function getAggregateResponsesInEventMessage({ eventResponses }, meId) {
  const responseTypes = ["GOING", "NOT_GOING", "MAYBE"];
  const responseMap = {};
  for (const type of responseTypes) {
    responseMap[type] = {
      response: type,
      responders: []
    };
  }
  for (const update of eventResponses || []) {
    const responseType = update.eventResponse || "UNKNOWN";
    if (responseType !== "UNKNOWN" && responseMap[responseType]) {
      responseMap[responseType].responders.push((0, import_generics.getKeyAuthor)(update.eventResponseMessageKey, meId));
    }
  }
  return Object.values(responseMap);
}
const aggregateMessageKeysNotFromMe = (keys) => {
  const keyMap = {};
  for (const { remoteJid, id, participant, fromMe } of keys) {
    if (!fromMe) {
      const uqKey = `${remoteJid}:${participant || ""}`;
      if (!keyMap[uqKey]) {
        keyMap[uqKey] = {
          jid: remoteJid,
          participant,
          messageIds: []
        };
      }
      keyMap[uqKey].messageIds.push(id);
    }
  }
  return Object.values(keyMap);
};
const REUPLOAD_REQUIRED_STATUS = [410, 404];
const downloadMediaMessage = async (message, type, options, ctx) => {
  const result = await downloadMsg().catch(async (error) => {
    if (ctx && typeof error?.status === "number" && // treat errors with status as HTTP failures requiring reupload
    REUPLOAD_REQUIRED_STATUS.includes(error.status)) {
      ctx.logger.info({ key: message.key }, "sending reupload media request...");
      message = await ctx.reuploadRequest(message);
      const result2 = await downloadMsg();
      return result2;
    }
    throw error;
  });
  return result;
  async function downloadMsg() {
    const mContent = extractMessageContent(message.message);
    if (!mContent) {
      throw new import_boom.Boom("No message present", { statusCode: 400, data: message });
    }
    const contentType = getContentType(mContent);
    let mediaType = contentType?.replace("Message", "");
    const media = mContent[contentType];
    if (!media || typeof media !== "object" || !("url" in media) && !("thumbnailDirectPath" in media)) {
      throw new import_boom.Boom(`"${contentType}" message is not a media message`);
    }
    let download;
    if ("thumbnailDirectPath" in media && !("url" in media)) {
      download = {
        directPath: media.thumbnailDirectPath,
        mediaKey: media.mediaKey
      };
      mediaType = "thumbnail-link";
    } else {
      download = media;
    }
    const stream = await (0, import_messages_media.downloadContentFromMessage)(download, mediaType, options);
    if (type === "buffer") {
      const bufferArray = [];
      for await (const chunk of stream) {
        bufferArray.push(chunk);
      }
      return Buffer.concat(bufferArray);
    }
    return stream;
  }
};
const assertMediaContent = (content) => {
  content = extractMessageContent(content);
  const mediaContent = content?.documentMessage || content?.imageMessage || content?.videoMessage || content?.audioMessage || content?.stickerMessage;
  if (!mediaContent) {
    throw new import_boom.Boom("given message is not a media message", { statusCode: 400, data: content });
  }
  return mediaContent;
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  aggregateMessageKeysNotFromMe,
  assertMediaContent,
  downloadMediaMessage,
  extractMessageContent,
  extractUrlFromText,
  generateForwardMessageContent,
  generateLinkPreviewIfRequired,
  generateWAMessage,
  generateWAMessageContent,
  generateWAMessageFromContent,
  getAggregateResponsesInEventMessage,
  getAggregateVotesInPollMessage,
  getContentType,
  getDevice,
  hasNonNullishProperty,
  normalizeMessageContent,
  prepareDisappearingMessageSettingContent,
  prepareWAMessageMedia,
  updateMessageWithEventResponse,
  updateMessageWithPollUpdate,
  updateMessageWithReaction,
  updateMessageWithReceipt
});
>>>>>>> origin/main
