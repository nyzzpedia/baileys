"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_RICH_NESTED_UNIFIED_RESPONSE_TYPENAME = exports.AI_RICH_UNIFIED_RESPONSE_TYPENAME_APP = exports.AI_RICH_UNIFIED_RESPONSE_TYPENAME = exports.AI_RICH_SECTION_TYPENAME = exports.EMBEDDED_SCREEN_TAB_TYPENAME = exports.EMBEDDED_SCREEN_CONTEXTUAL_TYPENAME = exports.EMBEDDED_SCREEN_SINGLE_TYPENAME = exports.EMBEDDED_SCREEN_TABBED_TYPENAME = exports.EMBEDDED_SCREEN_TYPENAME = exports.EMBEDDED_SCREEN_PRESENTATION = exports.botSourcesMetadata = exports.SourceProvider = exports.sendHtmlArtifact = exports.prepareFileArtifact = exports.botMediaMetadata = exports.fileLinkSection = exports.fileSection = exports.sendHtmlDocument = exports.HTML_MIME_TYPE = exports.sendHtmlApp = exports.htmlSection = exports.autoHeight = exports.scrollControls = exports.htmlMedia = exports.dataUri = exports.HTML_APP_BRIDGE = exports.lockHeight = exports.progressSection = exports.thinkingSection = exports.latexSection = exports.taskSection = exports.imageSection = exports.spacerSection = exports.dividerSection = exports.AddonActionType = exports.FooterActionType = exports.TaskStatus = exports.ThinkingIcon = exports.ImagineStatus = exports.ImagineType = exports.DividerType = exports.AI_RICH_PRIMITIVES_WEB_RENDERED = exports.AI_RICH_INLINE_ENTITIES = exports.AI_RICH_HTML_PRIMITIVE_CLASS = exports.AI_RICH_HTML_PRIMITIVE = exports.AI_RICH_ITEMS = exports.AI_RICH_PRIMITIVES_WITHOUT_SCHEMA = exports.AI_RICH_PRIMITIVE_INTERFACE = exports.AI_RICH_PRIMITIVES = exports.AI_RICH_LAYOUTS = void 0;
exports.readRichMessage = exports.decodeAIRich = exports.collectTypenames = exports.decodeBloksWidget = exports.sendBloksWidget = exports.sendAIRichMessage = exports.AIRichMessage = exports.aiRichContentItems = exports.aiRichTable = exports.aiRichInlineImage = exports.aiRichText = exports.aiRichSubmessage = exports.AI_RICH_SUBMESSAGE_KINDS = exports.AI_RICH_SUBMESSAGE_CONTENT_ITEMS = exports.AI_RICH_SUBMESSAGE_TABLE = exports.AI_RICH_SUBMESSAGE_INLINE_IMAGE = exports.AI_RICH_SUBMESSAGE_TEXT = exports.sendA2UIBloks = exports.buildA2UISection = exports.sendA2UI = exports.a2uiWidget = exports.a2uiSurface = exports.a2uiFallback = exports.a2uiListCard = exports.a2uiInfoCard = exports.a2uiCard = exports.a2uiRow = exports.a2uiColumn = exports.a2uiImage = exports.a2uiText = exports.A2UI_ROOT_ID = exports.A2UI_BASIC_CATALOG = exports.A2UI_VERSION = exports.bloksWidget = exports.bloksSection = exports.BLOKS_A2UI_SUPPORTED_ELEMENTS = exports.BLOKS_A2UI_REPLY_ACTION = exports.BLOKS_A2UI_TYPE = exports.footerActionSection = exports.readEmbeddedSections = exports.readEmbeddedTabs = exports.embeddedScreen = exports.AI_RICH_RESPONSE_KEYS = exports.embeddedTabbedContent = exports.embeddedTab = exports.AI_RICH_NODES = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const crypto_1 = require("crypto");
const index_js_1 = require("./index.js");
const messages_js_1 = require("../Utils/messages.js");
const html_app_js_1 = require("../Utils/html-app.js");
exports.AI_RICH_LAYOUTS = Object.freeze([
    'Single',
    'HScroll',
    'ActionRow',
    'VStack',
    'Grid',
    'FlexibleCountGrid',
    'RichListItem',
    'AddonAction',
    'MultipleResponse',
    'IGSuggestedBloomCard'
]);
exports.AI_RICH_PRIMITIVES = Object.freeze([
    'GenAIMarkdownTextUXPrimitive',
    'GenAICodeUXPrimitive',
    'GenATableUXPrimitive',
    'GenAIMetadataTextPrimitive',
    'GenAISearchResultPrimitive',
    'GenAIReelPrimitive',
    'GenAIPostPrimitive',
    'GenAIProductItemCardPrimitive',
    'GenAIImaginePrimitive',
    'GenAIFollowUpSuggestionPillPrimitive',
    'FOATextPrimitive',
    'FOABloksPrimitive',
    'GenAIImagePrimitive',
    'GenAIDividerPrimitive',
    'GenAISpacerPrimitive',
    'GenAITaskPrimitive',
    'GenAILatexUXPrimitive',
    'GenAIBotThinkingStatusPrimitive',
    'GenAIBotProgressStatusPrimitive',
    'GenAIMetaSubsQuotaUpsellPrimitive',
    'GenAIMapPrimitive',
    'GenAIVideoPrimitive',
    'GenAIReminderPrimitive',
    'GenAICommentPrimitive',
    'GenAICompactEntityPrimitive',
    'GenAIActionListPrimitive',
    'GenAISportsWidgetPrimitive',
    'GenAISearchAdPrimitive',
    'GenAISearchResultV2Primitive',
    'GenAISearchPlannerStepsPrimitive',
    'GenAISearchPlannerStepSnippetPrimitive',
    'GenAIChainOfThoughtStepPrimitive',
    'GenAIChainingSuggestionPrimitive',
    'GenAILocationPermissionPrimitive',
    'GenAITimestampPlaceholderPrimitive',
    'GenAIP13NTransparencyPrimitive',
    'GenAIProfessionalConsentPrimitive',
    'GenAI3PAccountLinkingUpsellPrimitive',
    'GenAI3PExtWidgetPrimitive',
    'GenAIFilePrimitive',
    'GenAIFileLinkPrimitive',
    'GenAIFooterActionPrimitive',
    'GenAIClippyWidgetPrimitive',
    'GenAIClippyFollowUpPrimitive',
    'GenAIaeacdsnwHtmlPrimitive',
    'GenAIQuizPrimitive',
    'GenAIActionGroupPrimitive',
    'GenAIFusedComparisonTablePrimitive'
]);
exports.AI_RICH_PRIMITIVE_INTERFACE = 'GenAIUXPrimitive';
exports.AI_RICH_PRIMITIVES_WITHOUT_SCHEMA = Object.freeze([
    'GenAIClippyWidgetPrimitive',
    'GenAIClippyFollowUpPrimitive'
]);
exports.AI_RICH_ITEMS = Object.freeze([
    'GenAIMediaItem',
    'GenAIPlaceDetailsItem',
    'GenAIPlaceEntityItem',
    'GenAISocialEntityItem',
    'GenAIProductEntityItem',
    'GenAISourcedItem',
    'GenAITopicLinkItem',
    'GenAIThreadSurfingItem',
    'GenAISideBySideSurveyItem',
    'GenAIIGCoachSuggestedPromptItem',
    'GenAI3PExtCalendarEventItem',
    'GenAI3PAccountLinkingBottomsheetAppItem',
    'GenAIActionListRow',
    'GenAISportsTeam',
    'GenAISportsVenue',
    'GenAISportsGroup',
    'GenAIContextualSourcesViewModel'
]);
exports.AI_RICH_HTML_PRIMITIVE = 'GenAIaeacdsnwHtmlPrimitive';
exports.AI_RICH_HTML_PRIMITIVE_CLASS = 'FOAHtmlPrimitive';
exports.AI_RICH_INLINE_ENTITIES = Object.freeze([
    'GenAIInlineLinkItem',
    'GenAISearchCitationItem',
    'GenAILatexItem',
    'GenAIDeeplinkItem'
]);
exports.AI_RICH_PRIMITIVES_WEB_RENDERED = Object.freeze([
    'GenAIMarkdownTextUXPrimitive',
    'GenAICodeUXPrimitive',
    'GenAILatexUXPrimitive',
    'GenATableUXPrimitive',
    'GenAIMetadataTextPrimitive',
    'GenAIDividerPrimitive',
    'GenAISpacerPrimitive',
    'GenAIImagePrimitive',
    'GenAIImaginePrimitive',
    'GenAIReelPrimitive',
    'GenAIPostPrimitive',
    'GenAIProductItemCardPrimitive',
    'GenAISearchResultPrimitive',
    'GenAIBotThinkingStatusPrimitive',
    'GenAIBotProgressStatusPrimitive',
    'GenAIMetaSubsQuotaUpsellPrimitive',
    'FOATextPrimitive',
    'FOABloksPrimitive'
]);
exports.DividerType = Object.freeze({ DOT: 'DOT', HORIZONTAL_LINE: 'HORIZONTAL_LINE' });
exports.ImagineType = Object.freeze({ IMAGINE: 'IMAGINE', ANIMATE: 'ANIMATE', MEMU: 'MEMU' });
exports.ImagineStatus = Object.freeze({ GENERATING: 'GENERATING', READY: 'READY', FAILED: 'FAILED' });
exports.ThinkingIcon = Object.freeze({ THINKING: 'THINKING', WEB_SEARCH: 'WEB_SEARCH', META_SEARCH: 'META_SEARCH' });
exports.TaskStatus = Object.freeze({ PENDING: 'PENDING', RUNNING: 'RUNNING', DONE: 'DONE' });
exports.FooterActionType = Object.freeze({
    OPEN_FULL_VIEW: 'OPEN_FULL_VIEW',
    DOWNLOAD_MEDIA: 'DOWNLOAD_MEDIA',
    GENERATE_IMAGE: 'GENERATE_IMAGE',
    CANCEL_REASONING: 'CANCEL_REASONING',
    UPGRADE_TO_SUBS: 'UPGRADE_TO_SUBS',
    COPY_LINK: 'COPY_LINK',
    REMIX_MEDIA: 'REMIX_MEDIA',
    USE_TEMPLATE: 'USE_TEMPLATE'
});
exports.AddonActionType = Object.freeze({
    COPY_TO_CLIPBOARD: 'COPY_TO_CLIPBOARD',
    SEND_TO_CHAT: 'SEND_TO_CHAT',
    FOLLOW_UP_PROMPT: 'FOLLOW_UP_PROMPT'
});
const trimEmpty = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined) {
            delete object[key];
        }
    }
    return object;
};
const dividerSection = ({ dividerType = exports.DividerType.HORIZONTAL_LINE } = {}) => index_js_1.AIRich.newLayout('Single', {
    divider_type: dividerType,
    __typename: 'GenAIDividerPrimitive'
});
exports.dividerSection = dividerSection;
const spacerSection = ({ spacing = 1 } = {}) => index_js_1.AIRich.newLayout('Single', {
    spacing,
    __typename: 'GenAISpacerPrimitive'
});
exports.spacerSection = spacerSection;
const imageSection = (url, { fallbackUrl, previewUrl, previewFallbackUrl } = {}) => index_js_1.AIRich.newLayout('Single', {
    full_image: { url, url_fallback: fallbackUrl ?? '' },
    preview_image: { url: previewUrl ?? url, url_fallback: previewFallbackUrl ?? fallbackUrl ?? '' },
    __typename: 'GenAIImagePrimitive'
});
exports.imageSection = imageSection;
const taskSection = ({ taskId, title = '', subtitle = '', status = exports.TaskStatus.PENDING }) => {
    if (!taskId) {
        throw new TypeError('taskSection requires taskId, an empty id makes WhatsApp drop the item');
    }
    return index_js_1.AIRich.newLayout('Single', {
        task_id: String(taskId),
        title,
        subtitle,
        status,
        __typename: 'GenAITaskPrimitive'
    });
};
exports.taskSection = taskSection;
const latexSection = (expression, { image, width = 100, height = 100, fontHeight = 83.333333333333, padding = 15 } = {}) => index_js_1.AIRich.newLayout('Single', {
    latex_expression: expression,
    ...(image
        ? {
            latex_image: { url: image, width, height },
            font_height: fontHeight,
            padding
        }
        : {}),
    __typename: 'GenAILatexUXPrimitive'
});
exports.latexSection = latexSection;
const statusSection = (typename) => (title, { icon = exports.ThinkingIcon.THINKING, inProgress = true, metaSearchApps = [], thoughtDurationSec } = {}) => index_js_1.AIRich.newLayout('Single', trimEmpty({
    title,
    icon,
    is_in_progress: inProgress,
    meta_search_apps: metaSearchApps,
    thought_duration_sec: thoughtDurationSec === undefined ? undefined : Number(thoughtDurationSec),
    __typename: typename
}));
exports.thinkingSection = statusSection('GenAIBotThinkingStatusPrimitive');
exports.progressSection = statusSection('GenAIBotProgressStatusPrimitive');
const lockHeight = (height) => {
    const px = Number(height);
    if (!Number.isFinite(px) || px <= 0) {
        throw new TypeError('height must be a positive number of pixels');
    }
    return '<style>html,body{margin:0;padding:0;height:' + px + 'px;max-height:' + px + 'px;overflow:hidden}'
        + '#__wrap{height:' + px + 'px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}</style>'
        + '<script>document.addEventListener("DOMContentLoaded",function(){'
        + 'var w=document.createElement("div");w.id="__wrap";'
        + 'while(document.body.firstChild)w.appendChild(document.body.firstChild);'
        + 'document.body.appendChild(w)});<' + '/script>';
};
exports.lockHeight = lockHeight;
exports.HTML_APP_BRIDGE = 'AndroidBridge';
const dataUri = (bytes, mimetype) => {
    if (typeof mimetype !== 'string' || !mimetype.includes('/')) {
        throw new TypeError('dataUri needs a mimetype like video/mp4');
    }
    const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
    if (!buffer.length) {
        throw new TypeError('dataUri needs a non-empty buffer');
    }
    return 'data:' + mimetype + ';base64,' + buffer.toString('base64');
};
exports.dataUri = dataUri;
const MEDIA_TAGS = new Set(['video', 'audio', 'img']);
const htmlMedia = (bytes, { mimetype, tag = 'video', label = 'Tap untuk memuat media', poster, id = 'm' + (0, crypto_1.randomUUID)().slice(0, 8), attributes = '' } = {}) => {
    if (!MEDIA_TAGS.has(tag)) {
        throw new TypeError('htmlMedia tag must be one of ' + [...MEDIA_TAGS].join(', '));
    }
    if (typeof id !== 'string' || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(id)) {
        throw new TypeError('htmlMedia id must start with a letter and stay alphanumeric');
    }
    const uri = (0, exports.dataUri)(bytes, mimetype);
    const controls = tag === 'img' ? '' : ' controls preload="none" playsinline';
    const cover = poster && tag === 'video' ? ' poster="' + String(poster).replace(/"/g, '&quot;') + '"' : '';
    const json = JSON.stringify(uri).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
    return '<' + tag + ' id="' + id + '"' + controls + cover + (attributes ? ' ' + attributes : '') + '></' + tag + '>'
        + '<button id="' + id + '_go" type="button">' + String(label).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]) + '</button>'
        + '<script>(function(){'
        + 'var src=' + json + ',el=document.getElementById(' + JSON.stringify(id) + '),go=document.getElementById(' + JSON.stringify(id + '_go') + ');'
        + 'go.addEventListener("click",function(){'
        + 'if(el.src)return;el.src=src;go.disabled=true;go.textContent="\\u2713";'
        + 'if(el.play)el.play().catch(function(){})});'
        + '})();<' + '/script>';
};
exports.htmlMedia = htmlMedia;
const scrollControls = ({ target = '#__wrap', step = 140, holdMs = 70, size = 36, side = 'right', inset = 6 } = {}) => {
    const px = Number(step);
    const hold = Number(holdMs);
    const box = Number(size);
    const edge = Number(inset);
    if (typeof target !== 'string' || target.trim() === '') {
        throw new TypeError('scrollControls target must be a CSS selector');
    }
    if (!Number.isFinite(px) || px <= 0) {
        throw new TypeError('scrollControls step must be a positive number of pixels');
    }
    if (!Number.isFinite(hold) || hold < 16) {
        throw new TypeError('scrollControls holdMs must be at least 16');
    }
    if (!Number.isFinite(box) || box < 24) {
        throw new TypeError('scrollControls size must be at least 24 pixels');
    }
    if (side !== 'right' && side !== 'left') {
        throw new TypeError('scrollControls side must be "right" or "left"');
    }
    if (!Number.isFinite(edge) || edge < 0) {
        throw new TypeError('scrollControls inset must not be negative');
    }
    return '<style>'
        + '#__sc{position:fixed;' + side + ':' + edge + 'px;bottom:' + edge + 'px;z-index:2147483647;'
        + 'display:none;flex-direction:column;gap:' + Math.round(box / 6) + 'px}'
        + '#__sc button{width:' + box + 'px;height:' + box + 'px;padding:0;border:0;'
        + 'border-radius:' + Math.round(box / 4) + 'px;background:rgba(0,0,0,.6);color:#fff;'
        + 'font:' + Math.round(box / 2) + 'px/1 system-ui;touch-action:none;cursor:pointer;'
        + '-webkit-tap-highlight-color:transparent}'
        + '#__sc button:disabled{opacity:.3}'
        + '</style>'
        + '<script>(function(){'
        + 'var STEP=' + px + ',HOLD=' + hold + ',SEL=' + JSON.stringify(target) + ';'
        + 'var box,up,down,timer=null;'
        + 'function pane(){return document.querySelector(SEL)||document.scrollingElement||document.body}'
        + 'function room(){var p=pane();return p?p.scrollHeight-p.clientHeight:0}'
        + 'function sync(){if(!box)return;var p=pane(),r=room();'
        + 'box.style.display=r>4?"flex":"none";if(r<=4)return;'
        + 'up.disabled=p.scrollTop<=0;down.disabled=p.scrollTop>=r-1}'
        + 'function move(by){var p=pane();if(!p)return;p.scrollTop+=by;sync()}'
        + 'function stop(){if(timer!==null){clearInterval(timer);timer=null}}'
        + 'function press(e,by){e.preventDefault();e.stopPropagation();stop();move(by);'
        + 'timer=setInterval(function(){move(by)},HOLD)}'
        + 'function make(label,by){var b=document.createElement("button");b.type="button";'
        + 'b.textContent=label;b.setAttribute("aria-label",by<0?"scroll up":"scroll down");'
        + 'b.addEventListener("touchstart",function(e){press(e,by)},{passive:false});'
        + 'b.addEventListener("touchend",function(e){e.preventDefault();stop()},{passive:false});'
        + 'b.addEventListener("touchcancel",stop);'
        + 'b.addEventListener("mousedown",function(e){press(e,by)});'
        + 'b.addEventListener("mouseup",stop);b.addEventListener("mouseleave",stop);'
        + 'b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation()});'
        + 'return b}'
        + 'function start(){if(box)return;'
        + 'box=document.createElement("div");box.id="__sc";'
        + 'up=make("\\u25b2",-STEP);down=make("\\u25bc",STEP);'
        + 'box.appendChild(up);box.appendChild(down);document.body.appendChild(box);'
        + 'var p=pane();if(p&&p.addEventListener)p.addEventListener("scroll",sync,{passive:true});'
        + 'if(typeof ResizeObserver==="function"){try{new ResizeObserver(sync).observe(document.body)}catch(e){}}'
        + 'addEventListener("load",sync);sync()}'
        + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();'
        + 'window.__scrollControls={by:move,sync:sync};'
        + '})();<' + '/script>';
};
exports.scrollControls = scrollControls;
const autoHeight = ({ min = 60, max = 900, settleMs = 120, maxReports = 24 } = {}) => {
    const low = Number(min);
    const high = Number(max);
    const wait = Number(settleMs);
    const cap = Number(maxReports);
    if (!Number.isFinite(low) || low <= 0) {
        throw new TypeError('autoHeight min must be a positive number of pixels');
    }
    if (!Number.isFinite(high) || high <= low) {
        throw new TypeError('autoHeight max must be greater than min');
    }
    if (!Number.isFinite(wait) || wait < 0) {
        throw new TypeError('autoHeight settleMs must not be negative');
    }
    if (!Number.isFinite(cap) || cap < 1) {
        throw new TypeError('autoHeight maxReports must be at least 1');
    }
    return '<style>html,body{margin:0;padding:0}</style>'
        + '<script>(function(){'
        + 'var LOW=' + low + ',HIGH=' + high + ',WAIT=' + wait + ',CAP=' + cap + ';'
        + 'var sent=[],timer=null,stopped=false;'
        + 'function measure(){var d=document.documentElement,b=document.body;'
        + 'var h=Math.max(d?d.scrollHeight:0,b?b.scrollHeight:0,b?b.offsetHeight:0);'
        + 'return Math.min(HIGH,Math.max(LOW,Math.ceil(h)))}'
        + 'function report(){if(stopped)return;var h=measure();'
        + 'if(sent.length&&sent[sent.length-1]===h)return;'
        + 'if(sent.length>=2&&sent[sent.length-2]===h){stopped=true;return}'
        + 'sent.push(h);if(sent.length>=CAP)stopped=true;'
        + 'try{window.AndroidBridge.updateSize(h)}catch(e){stopped=true}}'
        + 'function schedule(){if(stopped)return;'
        + 'if(timer!==null)clearTimeout(timer);timer=setTimeout(function(){timer=null;report()},WAIT)}'
        + 'function start(){report();'
        + 'if(typeof ResizeObserver==="function"&&document.body){'
        + 'try{new ResizeObserver(schedule).observe(document.body)}catch(e){}}'
        + 'addEventListener("load",schedule)}'
        + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();'
        + '})();<' + '/script>';
};
exports.autoHeight = autoHeight;
const htmlSection = (html, { trustedSources = [], height, typename = exports.AI_RICH_HTML_PRIMITIVE } = {}) => {
    if (typeof html !== 'string' || html.trim() === '') {
        throw new TypeError('htmlSection requires a non-empty HTML string');
    }
    if (!Array.isArray(trustedSources)) {
        throw new TypeError('htmlSection trustedSources must be an array of strings');
    }
    if (typeof typename !== 'string' || typename.trim() === '') {
        throw new TypeError('htmlSection typename must be a non-empty string');
    }
    return index_js_1.AIRich.newLayout('Single', {
        payload: height === undefined ? html : (0, exports.lockHeight)(height) + html,
        trusted_sources: trustedSources.map(String),
        __typename: typename
    });
};
exports.htmlSection = htmlSection;
const sendHtmlApp = async (sock, jid, html, { title = '', label, trustedSources, height, autoHeight: auto, scrollButtons, typename, id, bypassDownload = false, guard = 'warn', ...options } = {}) => {
    if (!sock) {
        throw new TypeError('sendHtmlApp requires a socket as the first argument');
    }
    if (!jid) {
        throw new TypeError('sendHtmlApp requires a target jid');
    }
    if (auto && height !== undefined) {
        throw new TypeError('sendHtmlApp takes either height or autoHeight, not both');
    }
    if (auto) {
        html = (0, exports.autoHeight)(auto === true ? undefined : auto) + html;
    }
    if (scrollButtons) {
        html += (0, exports.scrollControls)(scrollButtons === true ? undefined : scrollButtons);
    }
    if (guard !== false) {
        const report = (0, html_app_js_1.checkHtmlApp)(html, { height });
        if (!report.ok && guard === true) {
            throw new TypeError('this html app will not behave in the WebView:\n  ' + report.problems.join('\n  '));
        }
        if (guard === 'warn') {
            for (const problem of report.problems) {
                sock.logger?.warn({ jid }, 'html app: ' + problem);
            }
            for (const warning of report.warnings) {
                sock.logger?.warn({ jid }, 'html app: ' + warning);
            }
        }
    }
    const rich = new index_js_1.AIRich(sock);
    if (title) {
        rich.setTitle(title);
    }
    rich._addContent((0, exports.htmlSection)(html, { trustedSources, height, ...(typename ? { typename } : {}) }), label ? { messageType: 2, messageText: String(label) } : undefined, id ? { id } : {});
    return rich.send(jid, { bypassDownload, ...options });
};
exports.sendHtmlApp = sendHtmlApp;
exports.HTML_MIME_TYPE = 'text/html';
const sendHtmlDocument = async (sock, jid, html, { fileName = 'app.html', caption, ...options } = {}) => {
    if (!sock) {
        throw new TypeError('sendHtmlDocument requires a socket as the first argument');
    }
    if (!jid) {
        throw new TypeError('sendHtmlDocument requires a target jid');
    }
    if (typeof html !== 'string' || html.trim() === '') {
        throw new TypeError('sendHtmlDocument requires a non-empty HTML string');
    }
    const name = String(fileName);
    if (!/\.html?$/i.test(name)) {
        throw new TypeError('sendHtmlDocument fileName must end with .html or .htm');
    }
    return sock.sendMessage(jid, {
        document: Buffer.from(html, 'utf-8'),
        mimetype: exports.HTML_MIME_TYPE,
        fileName: name,
        ...(caption ? { caption: String(caption) } : {}),
        ...options
    });
};
exports.sendHtmlDocument = sendHtmlDocument;
const fileArtifact = (typename) => (url, { title = '', fileExtension = 'html', fileLength = 0, pageCount, previewImage } = {}) => {
    if (typeof url !== 'string' || url.trim() === '') {
        throw new TypeError('a file section requires a non-empty url');
    }
    return index_js_1.AIRich.newLayout('Single', trimEmpty({
        title: String(title),
        url,
        file_extension: String(fileExtension).replace(/^\./, ''),
        file_length: Number(fileLength) || 0,
        page_count: pageCount === undefined ? undefined : Number(pageCount) || 0,
        preview_image: previewImage,
        __typename: typename
    }));
};
exports.fileSection = fileArtifact('GenAIFilePrimitive');
exports.fileLinkSection = fileArtifact('GenAIFileLinkPrimitive');
const b64 = (value) => (value === undefined || value === null ? undefined : Buffer.isBuffer(value) || value instanceof Uint8Array ? Buffer.from(value).toString('base64') : String(value));
const botMediaMetadata = (documentMessage) => {
    if (!documentMessage) {
        throw new TypeError('botMediaMetadata requires a prepared document message');
    }
    return trimEmpty({
        fileSha256: b64(documentMessage.fileSha256),
        mediaKey: b64(documentMessage.mediaKey),
        fileEncSha256: b64(documentMessage.fileEncSha256),
        directPath: documentMessage.directPath,
        mediaKeyTimestamp: documentMessage.mediaKeyTimestamp ? Number(documentMessage.mediaKeyTimestamp) : undefined,
        mimetype: documentMessage.mimetype
    });
};
exports.botMediaMetadata = botMediaMetadata;
const prepareFileArtifact = async (sock, content, { mimetype = exports.HTML_MIME_TYPE, fileName = 'app.html', title, id } = {}) => {
    if (!sock) {
        throw new TypeError('prepareFileArtifact requires a socket as the first argument');
    }
    const body = typeof content === 'string' ? Buffer.from(content, 'utf-8') : content;
    if (!Buffer.isBuffer(body) && !(body instanceof Uint8Array)) {
        throw new TypeError('prepareFileArtifact content must be a string or a buffer');
    }
    const prepared = await (0, messages_js_1.prepareWAMessageMedia)({ document: Buffer.from(body), mimetype, fileName }, { upload: sock.waUploadToServer });
    const documentMessage = prepared.documentMessage;
    const media = (0, exports.botMediaMetadata)(documentMessage);
    const mediaId = id ?? (0, crypto_1.randomUUID)();
    return {
        mediaId,
        media,
        documentMessage,
        section: index_js_1.AIRich.newLayout('Single', {
            title: String(title || fileName),
            url: documentMessage.url ?? '',
            file_extension: fileName.includes('.') ? fileName.split('.').pop() : '',
            file_length: Number(documentMessage.fileLength) || 0,
            preview_image: {
                media_id: mediaId,
                mime_type: mimetype,
                url: documentMessage.url ?? '',
                url_fallback: ''
            },
            __typename: 'GenAIFilePrimitive'
        }),
        mediaDetails: { id: mediaId, previewMedia: media, highResMedia: media }
    };
};
exports.prepareFileArtifact = prepareFileArtifact;
const sendHtmlArtifact = async (sock, jid, html, { fileName = 'app.html', title, label, id, bypassDownload = false, ...options } = {}) => {
    if (!jid) {
        throw new TypeError('sendHtmlArtifact requires a target jid');
    }
    const artifact = await (0, exports.prepareFileArtifact)(sock, html, { mimetype: exports.HTML_MIME_TYPE, fileName, title, id });
    const rich = new index_js_1.AIRich(sock);
    if (title) {
        rich.setTitle(title);
    }
    rich.setBotMetadata({ unifiedResponseMutation: { mediaDetailsMetadataList: [artifact.mediaDetails] } });
    rich._addContent(artifact.section, label ? { messageType: 2, messageText: String(label) } : undefined, {});
    const message = await rich.send(jid, { bypassDownload, ...options });
    return { message, mediaId: artifact.mediaId };
};
exports.sendHtmlArtifact = sendHtmlArtifact;
exports.SourceProvider = Object.freeze({ UNKNOWN: 0, BING: 1, GOOGLE: 2, SUPPORT: 3, OTHER: 4 });
const botSourcesMetadata = (sources) => {
    if (!Array.isArray(sources) || sources.length === 0) {
        throw new TypeError('botSourcesMetadata requires a non-empty array of sources');
    }
    return {
        sources: sources.map((source, index) => {
            if (!source || typeof source !== 'object' || Array.isArray(source)) {
                throw new TypeError('each source must be a plain object');
            }
            if (!source.url) {
                throw new TypeError('each source requires a url');
            }
            return trimEmpty({
                provider: source.provider ?? exports.SourceProvider.OTHER,
                sourceProviderUrl: String(source.url),
                sourceTitle: source.title === undefined ? undefined : String(source.title),
                sourceQuery: source.query === undefined ? undefined : String(source.query),
                faviconCdnUrl: source.favicon === undefined ? undefined : String(source.favicon),
                thumbnailCdnUrl: source.thumbnail === undefined ? undefined : String(source.thumbnail),
                citationNumber: source.citation === undefined ? index + 1 : Number(source.citation)
            });
        })
    };
};
exports.botSourcesMetadata = botSourcesMetadata;
exports.EMBEDDED_SCREEN_PRESENTATION = Object.freeze({
    HALF_HEIGHT: 'HALF_HEIGHT',
    FULL_HEIGHT: 'FULL_HEIGHT'
});
exports.EMBEDDED_SCREEN_TYPENAME = 'FOAUnifiedResponseEmbeddedScreen';
exports.EMBEDDED_SCREEN_TABBED_TYPENAME = 'FOAEmbeddedScreenContentTabbed';
exports.EMBEDDED_SCREEN_SINGLE_TYPENAME = 'FOAEmbeddedSingleScreen';
exports.EMBEDDED_SCREEN_CONTEXTUAL_TYPENAME = 'GenAIEmbeddedContextualScreenContent';
exports.EMBEDDED_SCREEN_TAB_TYPENAME = 'FOAUnifiedResponseTab';
exports.AI_RICH_SECTION_TYPENAME = index_js_1.AIRich.SECTION_TYPENAME;
exports.AI_RICH_UNIFIED_RESPONSE_TYPENAME = index_js_1.AIRich.UNIFIED_RESPONSE_TYPENAME;
exports.AI_RICH_UNIFIED_RESPONSE_TYPENAME_APP = 'GenAIUnifiedResponse';
exports.AI_RICH_NESTED_UNIFIED_RESPONSE_TYPENAME = 'GenAINestedUnifiedResponse';
exports.AI_RICH_NODES = Object.freeze([
    'GenAIQuizQuestion',
    'GenAIActionButton',
    'GenAIFusedComparisonColumn',
    'GenAIFusedComparisonRow',
    'GenAIFusedComparisonCTA',
    'FOAEmbeddedSingleScreen',
    'GenAI3PAccountLinkingBottomsheet',
    'GenAI3PExtArtifactConfirmation',
    'GenAI3PExtCalendarAttendee',
    'GenAI3PExtCalendarDateSection',
    'GenAI3PExtCalendarEventList',
    'GenAI3PExtConnectorPendingToolCall',
    'GenAI3PExtWidgetCTA',
    'GenAI3PExtWidgetStandardHeader',
    'GenAI3PExtWidgetToast',
    'GenAIAmericanFootballGameContent',
    'GenAIChainOfThoughtStepMarkdownText',
    'GenAICodeBlockData',
    'GenAIEmbeddedContextualScreenContent',
    'GenAIImaginePrimitiveStatusUpdate',
    'GenAIImagineThumbnail',
    'GenAIMapItemLocation',
    'GenAIMapItemStaticMap',
    'GenAIMarketplaceMetadata',
    'GenAIMetaSubsQuotaUpsellButton',
    'GenAINestedUnifiedResponse',
    'GenAIP13nUiSignalValue',
    'GenAIP13nUiSignals',
    'GenAIPlaceDetailsItemCategory',
    'GenAIPlaceDetailsItemOpeningHours',
    'GenAIPlaceDetailsItemOpeningHoursTime',
    'GenAIPlaceDetailsItemRating',
    'GenAISearchPlannerInstruction',
    'GenAISearchPlannerStep',
    'GenAISoccerGameContent',
    'GenAISportsTeamIcon',
    'GenAISportsTeamRecord',
    'GenAIStepDeepResearchEntry',
    'GenAIStepSkillEntry',
    'GenAIStepSubagentEntry',
    'GenAIStepThoughtEntry',
    'GenAIStepWebLinkSource',
    'GenAITableCell',
    'GenAITableRow',
    'GenAITextInlineEntity',
    'GenAIThreadSurfingPrompt',
    'GenAIUnifiedResponse',
    'GenAIVideoMusicClipInfo',
    'GenAIVideoTextToSpeechInfo',
    'GenAIWidgetPlacesItemAddress'
]);
const readTypename = (label, value) => {
    if (value === undefined) {
        return undefined;
    }
    if (typeof value !== 'string' || value.trim() === '') {
        throw new TypeError(label + ' typename must be a non-empty string');
    }
    return value;
};
const embeddedTab = ({ id, header, tabHeader, sections = [], typename } = {}) => {
    if (!Array.isArray(sections)) {
        throw new TypeError('embeddedTab sections must be an array of sections');
    }
    return trimEmpty({
        __typename: readTypename('embeddedTab', typename),
        id: id ?? (0, crypto_1.randomUUID)(),
        header,
        tab_header: tabHeader,
        sections
    });
};
exports.embeddedTab = embeddedTab;
const embeddedTabbedContent = (tabs, { typename = exports.EMBEDDED_SCREEN_TABBED_TYPENAME } = {}) => {
    if (!Array.isArray(tabs)) {
        throw new TypeError('embeddedTabbedContent tabs must be an array of tabs');
    }
    return { __typename: readTypename('embeddedTabbedContent', typename), tabs };
};
exports.embeddedTabbedContent = embeddedTabbedContent;
exports.AI_RICH_RESPONSE_KEYS = Object.freeze([
    'chunk_id', 'surface', 'product', 'thread_type', 'is_forwarded', 'is_optimistic', 'nested_responses'
]);
const embeddedScreen = ({ id, title, content, tabs, tabsTypename, typename, header, body, artifacts, steps, stepEntries, sources, pollId } = {}) => {
    if (content !== undefined && !Array.isArray(content)) {
        throw new TypeError('embeddedScreen content must be an array of sections');
    }
    if (tabs !== undefined && !Array.isArray(tabs)) {
        throw new TypeError('embeddedScreen tabs must be an array of tabs');
    }
    for (const [name, value] of [['artifacts', artifacts], ['steps', steps], ['stepEntries', stepEntries], ['sources', sources]]) {
        if (value !== undefined && !Array.isArray(value)) {
            throw new TypeError('embeddedScreen ' + name + ' must be an array');
        }
    }
    const entries = content === undefined ? [] : [...content];
    if (tabs !== undefined) {
        entries.push((0, exports.embeddedTabbedContent)(tabs, { typename: tabsTypename ?? exports.EMBEDDED_SCREEN_TABBED_TYPENAME }));
    }
    return trimEmpty({
        __typename: readTypename('embeddedScreen', typename),
        id: id ?? (0, crypto_1.randomUUID)(),
        title: title === undefined ? undefined : String(title),
        content: entries.length ? entries : undefined,
        header,
        body,
        artifacts,
        steps,
        step_entries: stepEntries,
        sources,
        poll_id: pollId
    });
};
exports.embeddedScreen = embeddedScreen;
const readEmbeddedTabs = (screen) => {
    const tabs = [];
    if (Array.isArray(screen?.tabs)) {
        tabs.push(...screen.tabs);
    }
    for (const entry of Array.isArray(screen?.content) ? screen.content : []) {
        if (Array.isArray(entry?.tabs)) {
            tabs.push(...entry.tabs);
        }
    }
    return tabs;
};
exports.readEmbeddedTabs = readEmbeddedTabs;
const readEmbeddedSections = (screen) => {
    const sections = [];
    for (const entry of Array.isArray(screen?.content) ? screen.content : []) {
        if (entry?.view_model) {
            sections.push(entry);
            continue;
        }
        for (const section of Array.isArray(entry?.sections) ? entry.sections : []) {
            sections.push(section);
        }
    }
    for (const tab of (0, exports.readEmbeddedTabs)(screen)) {
        for (const section of Array.isArray(tab?.sections) ? tab.sections : []) {
            sections.push(section);
        }
    }
    return sections;
};
exports.readEmbeddedSections = readEmbeddedSections;
const footerActionSection = (actionType, { buttonText = '', url } = {}) => {
    if (!Object.values(exports.FooterActionType).includes(actionType)) {
        throw new TypeError('footerActionSection actionType must be one of ' + Object.values(exports.FooterActionType).join(', '));
    }
    return index_js_1.AIRich.newLayout('Single', {
        cta_text: String(buttonText),
        cta_type: actionType,
        ...(url ? { cta_url: String(url) } : {}),
        __typename: 'GenAIFooterActionPrimitive'
    });
};
exports.footerActionSection = footerActionSection;
exports.BLOKS_A2UI_TYPE = 'im_a2ui';
exports.BLOKS_A2UI_REPLY_ACTION = 'a2ui_reply_action';
exports.BLOKS_A2UI_SUPPORTED_ELEMENTS = Object.freeze(['info_card', 'list_card']);
const bloksPayloadData = (data) => {
    if (data === undefined || data === null) {
        return '';
    }
    if (typeof data === 'string') {
        return data;
    }
    if (typeof data !== 'object' || Array.isArray(data)) {
        throw new TypeError('bloks data must be a JSON string or a plain object');
    }
    return JSON.stringify(data);
};
const bloksType = (type, caller) => {
    if (typeof type !== 'string' || type.trim() === '') {
        throw new TypeError(caller + ' requires a non-empty bloks type');
    }
    return type;
};
const bloksSection = (type, data, { uuid, initialResponse = '', versioningId = '' } = {}) => index_js_1.AIRich.newLayout('Single', {
    type: bloksType(type, 'bloksSection'),
    data: bloksPayloadData(data),
    uuid: uuid ?? (0, crypto_1.randomUUID)(),
    initial_response: String(initialResponse),
    versioning_id: String(versioningId),
    __typename: 'FOABloksPrimitive'
});
exports.bloksSection = bloksSection;
const bloksWidget = ({ type, data, uuid, fallback = '' } = {}) => ({
    type: bloksType(type, 'bloksWidget'),
    data: bloksPayloadData(data),
    uuid: uuid ?? (0, crypto_1.randomUUID)(),
    fallback: String(fallback)
});
exports.bloksWidget = bloksWidget;
exports.A2UI_VERSION = 'v0.9';
exports.A2UI_BASIC_CATALOG = 'https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json';
exports.A2UI_ROOT_ID = 'root';
const a2uiNode = (component) => (id, extra = {}) => {
    if (typeof id !== 'string' || id.trim() === '') {
        throw new TypeError('every a2ui component needs a non-empty id');
    }
    return trimEmpty({ id, component, ...extra });
};
const a2uiText = (id, text, { variant = 'body' } = {}) => a2uiNode('Text')(id, { text: String(text), variant });
exports.a2uiText = a2uiText;
const a2uiImage = (id, url, { variant = 'header', fit = 'cover' } = {}) => {
    if (typeof url !== 'string' || url.trim() === '') {
        throw new TypeError('a2uiImage requires a url');
    }
    return a2uiNode('Image')(id, { url, variant, fit });
};
exports.a2uiImage = a2uiImage;
const a2uiContainer = (component) => (id, children = []) => {
    if (!Array.isArray(children)) {
        throw new TypeError('a2ui container children must be an array of component ids');
    }
    return a2uiNode(component)(id, { children: children.map(String) });
};
exports.a2uiColumn = a2uiContainer('Column');
exports.a2uiRow = a2uiContainer('Row');
const a2uiCard = (id, child) => {
    if (typeof child !== 'string' || child.trim() === '') {
        throw new TypeError('a2uiCard takes the id of one child component, not an array');
    }
    return a2uiNode('Card')(id, { child });
};
exports.a2uiCard = a2uiCard;
const a2uiElement = (type) => (element = {}) => {
    if (element === null || typeof element !== 'object' || Array.isArray(element)) {
        throw new TypeError('a2ui ' + type + ' element must be a plain object');
    }
    return { type, ...element };
};
exports.a2uiInfoCard = a2uiElement('info_card');
exports.a2uiListCard = a2uiElement('list_card');
const A2UI_FALLBACK_KEYS = Object.freeze(['text', 'title', 'label', 'body']);
const a2uiFallback = (components) => {
    const list = Array.isArray(components)
        ? components
        : (components && typeof components === 'object' ? [components] : []);
    return list
        .map(component => A2UI_FALLBACK_KEYS
        .map(key => component?.[key])
        .find(value => typeof value === 'string' && value.trim() !== '') ?? '')
        .filter(Boolean)
        .join('\n');
};
exports.a2uiFallback = a2uiFallback;
const a2uiSurface = (components, { surfaceId, root = exports.A2UI_ROOT_ID, catalogId, sendDataModel, version = exports.A2UI_VERSION, type, title } = {}) => {
    if (!Array.isArray(components) || components.length === 0) {
        throw new TypeError('a2uiSurface requires at least one component');
    }
    if (!components.some(component => component?.id === root)) {
        throw new TypeError('a2ui components must include one with id "' + root + '" to serve as the root');
    }
    return trimEmpty({
        version,
        type,
        title,
        createSurface: trimEmpty({
            surfaceId: surfaceId ?? 'card-' + (0, crypto_1.randomUUID)(),
            root,
            catalogId,
            sendDataModel: sendDataModel === undefined ? undefined : !!sendDataModel,
            components
        })
    });
};
exports.a2uiSurface = a2uiSurface;
const a2uiWidget = (components, { uuid, surfaceId, root, catalogId, sendDataModel, version, type, title, fallback, data } = {}) => {
    const id = uuid ?? (0, crypto_1.randomUUID)();
    const payload = data ?? (0, exports.a2uiSurface)(components, { surfaceId: surfaceId ?? 'card-' + id, root, catalogId, sendDataModel, version, type, title });
    return (0, exports.bloksWidget)({
        type: exports.BLOKS_A2UI_TYPE,
        uuid: id,
        fallback: fallback === undefined ? (0, exports.a2uiFallback)(Array.isArray(components) && components.length ? components : payload) : fallback,
        data: payload
    });
};
exports.a2uiWidget = a2uiWidget;
const sendA2UI = async (sock, jid, components, { buttons = [], contextInfo, messageId, additionalNodes = [], ...options } = {}) => {
    if (!sock) {
        throw new TypeError('sendA2UI requires a socket as the first argument');
    }
    if (!jid) {
        throw new TypeError('sendA2UI requires a target jid');
    }
    if (!Array.isArray(buttons)) {
        throw new TypeError('sendA2UI buttons must be an array of native flow buttons');
    }
    const widget = (0, exports.a2uiWidget)(components, options);
    const text = widget.fallback;
    const msg = (0, messages_js_1.generateWAMessageFromContent)(jid, {
        interactiveMessage: trimEmpty({
            nativeFlowMessage: { buttons, messageParamsJson: JSON.stringify({}), messageVersion: 1 },
            bloksWidget: widget,
            ...(text ? { body: { text } } : {}),
            contextInfo
        })
    }, { messageId, ...options });
    await sock.relayMessage(msg.key.remoteJid, msg.message, {
        messageId: msg.key.id,
        additionalNodes: [
            {
                tag: 'biz',
                attrs: {},
                content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }]
            },
            ...additionalNodes
        ],
        ...options
    });
    return msg;
};
exports.sendA2UI = sendA2UI;
const buildA2UISection = (components, { uuid, surfaceId, root, catalogId, sendDataModel, version, type, title, data, initialResponse, versioningId } = {}) => (0, exports.bloksSection)(exports.BLOKS_A2UI_TYPE, data ?? (0, exports.a2uiSurface)(components, { surfaceId, root, catalogId, sendDataModel, version, type, title }), { uuid, initialResponse, versioningId });
exports.buildA2UISection = buildA2UISection;
const sendA2UIBloks = async (sock, jid, components, { uuid, surfaceId, root, catalogId, sendDataModel, version, type, title, data, initialResponse, versioningId, ...options } = {}) => {
    if (!sock) {
        throw new TypeError('sendA2UIBloks requires a socket as the first argument');
    }
    if (!jid) {
        throw new TypeError('sendA2UIBloks requires a target jid');
    }
    const rich = new index_js_1.AIRich(sock);
    rich.addSection((0, exports.buildA2UISection)(components, { uuid, surfaceId, root, catalogId, sendDataModel, version, type, title, data, initialResponse, versioningId }));
    return rich.send(jid, options);
};
exports.sendA2UIBloks = sendA2UIBloks;
exports.AI_RICH_SUBMESSAGE_TEXT = 2;
exports.AI_RICH_SUBMESSAGE_INLINE_IMAGE = 3;
exports.AI_RICH_SUBMESSAGE_TABLE = 4;
exports.AI_RICH_SUBMESSAGE_CONTENT_ITEMS = 9;
const AIRICH_TYPENAME = 'FOABloksPrimitive';
const AI_RICH_SUBMESSAGE_FACTORIES = Object.freeze({
    text: (text) => ({
        messageType: exports.AI_RICH_SUBMESSAGE_TEXT,
        messageText: String(text)
    }),
    inline_image: ({ previewUrl, highResUrl, sourceUrl, text = '', alignment, tapLinkUrl } = {}) => {
        if (typeof previewUrl !== 'string' || previewUrl.trim() === '') {
            throw new TypeError('inline_image requires a previewUrl');
        }
        return {
            messageType: exports.AI_RICH_SUBMESSAGE_INLINE_IMAGE,
            imageMetadata: trimEmpty({
                imageUrl: trimEmpty({
                    imagePreviewUrl: previewUrl,
                    imageHighResUrl: highResUrl,
                    sourceUrl
                }),
                imageText: text,
                alignment,
                tapLinkUrl
            })
        };
    },
    table: ({ rows, title } = {}) => {
        if (!Array.isArray(rows) || rows.length === 0) {
            throw new TypeError('table requires a non-empty rows array');
        }
        return {
            messageType: exports.AI_RICH_SUBMESSAGE_TABLE,
            tableMetadata: trimEmpty({
                rows: rows.map(row => ({ items: row.items.map(String), isHeading: !!row.isHeading })),
                title
            })
        };
    },
    content_items: ({ items, ...rest } = {}) => {
        if (!Array.isArray(items) || items.length === 0) {
            throw new TypeError('content_items requires a non-empty items array');
        }
        return {
            messageType: exports.AI_RICH_SUBMESSAGE_CONTENT_ITEMS,
            contentItemsMetadata: { ...rest, items }
        };
    }
});
exports.AI_RICH_SUBMESSAGE_KINDS = Object.freeze(Object.keys(AI_RICH_SUBMESSAGE_FACTORIES));
const aiRichSubmessage = (kind, payload = {}) => {
    const factory = AI_RICH_SUBMESSAGE_FACTORIES[kind];
    if (!factory) {
        throw new TypeError('unknown AIRich submessage kind "' + kind + '"; expected one of ' + exports.AI_RICH_SUBMESSAGE_KINDS.join(', '));
    }
    return factory(payload);
};
exports.aiRichSubmessage = aiRichSubmessage;
const aiRichText = (text) => (0, exports.aiRichSubmessage)('text', text);
exports.aiRichText = aiRichText;
const aiRichInlineImage = (image) => (0, exports.aiRichSubmessage)('inline_image', image);
exports.aiRichInlineImage = aiRichInlineImage;
const aiRichTable = (table) => (0, exports.aiRichSubmessage)('table', table);
exports.aiRichTable = aiRichTable;
const aiRichContentItems = (content) => (0, exports.aiRichSubmessage)('content_items', content);
exports.aiRichContentItems = aiRichContentItems;
exports.AIRichMessage = {
    SUBMESSAGE_KINDS: exports.AI_RICH_SUBMESSAGE_KINDS,
    text: exports.aiRichText,
    inlineImage: exports.aiRichInlineImage,
    table: exports.aiRichTable,
    contentItems: exports.aiRichContentItems,
    submessage: exports.aiRichSubmessage,
    textSection: (text) => index_js_1.AIRich.newLayout('Single', {
        __typename: AIRICH_TYPENAME,
        messageText: String(text)
    }),
    nativeFlowSection: (name, params, { uuid, initialResponse = '', versioningId = '' } = {}) => (0, exports.bloksSection)(name, params, { uuid, initialResponse, versioningId })
};
const sendAIRichMessage = async (sock, jid, { sections = [], text, nativeFlow, submessages = [], forwardWrapper, ...options } = {}) => {
    if (!sock) {
        throw new TypeError('sendAIRichMessage requires a socket as the first argument');
    }
    if (!jid) {
        throw new TypeError('sendAIRichMessage requires a target jid');
    }
    const rich = new index_js_1.AIRich(sock);
    let sectionCount = 0;
    if (text !== undefined && text !== null && String(text) !== '') {
        rich.addSection(exports.AIRichMessage.textSection(text));
        sectionCount += 1;
    }
    for (const section of sections) {
        rich.addSection(section);
        sectionCount += 1;
    }
    if (nativeFlow !== undefined) {
        if (!nativeFlow || typeof nativeFlow !== 'object') {
            throw new TypeError('sendAIRichMessage nativeFlow must be { name, params }');
        }
        rich.addSection(exports.AIRichMessage.nativeFlowSection(nativeFlow.name, nativeFlow.params ?? {}));
        sectionCount += 1;
    }
    for (const submessage of submessages) {
        rich.addSubmessage(submessage);
    }
    if (sectionCount === 0 && !submessages.length) {
        throw new TypeError('sendAIRichMessage needs at least one section, text, nativeFlow, or submessage');
    }
    return rich.send(jid, { ...(forwardWrapper === undefined ? {} : { forwardWrapper }), ...options });
};
exports.sendAIRichMessage = sendAIRichMessage;
const sendBloksWidget = async (sock, jid, { type, data, uuid, fallback = '', body, contextInfo, messageId, additionalNodes = [], ...options } = {}) => {
    if (!sock) {
        throw new TypeError('sendBloksWidget requires a socket as the first argument');
    }
    if (!jid) {
        throw new TypeError('sendBloksWidget requires a target jid');
    }
    const widget = (0, exports.bloksWidget)({ type, data, uuid, fallback });
    const text = body === undefined ? widget.fallback : String(body);
    const msg = (0, messages_js_1.generateWAMessageFromContent)(jid, {
        interactiveMessage: {
            bloksWidget: widget,
            ...(text ? { body: { text } } : {}),
            ...(contextInfo ? { contextInfo } : {})
        }
    }, { messageId, ...options });
    await sock.relayMessage(msg.key.remoteJid, msg.message, {
        messageId: msg.key.id,
        additionalNodes: [
            {
                tag: 'biz',
                attrs: {},
                content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }]
            },
            ...additionalNodes
        ],
        ...options
    });
    return msg;
};
exports.sendBloksWidget = sendBloksWidget;
const decodeBloksWidget = (msg) => {
    const message = msg?.message ?? msg;
    const interactive = message?.interactiveMessage ??
        message?.viewOnceMessage?.message?.interactiveMessage ??
        message?.viewOnceMessageV2?.message?.interactiveMessage;
    const widget = interactive?.bloksWidget;
    if (!widget) {
        return null;
    }
    let params = null;
    try {
        params = widget.data ? JSON.parse(widget.data) : null;
    }
    catch {
        params = null;
    }
    return {
        type: widget.type ?? '',
        uuid: widget.uuid ?? '',
        fallback: widget.fallback ?? '',
        data: widget.data ?? '',
        params
    };
};
exports.decodeBloksWidget = decodeBloksWidget;
const collectTypenames = (root, { limit = 20000 } = {}) => {
    const found = new Set();
    const stack = [root];
    let seen = 0;
    while (stack.length && seen < limit) {
        const node = stack.pop();
        seen++;
        if (Array.isArray(node)) {
            for (const entry of node) {
                if (entry && typeof entry === 'object') {
                    stack.push(entry);
                }
            }
            continue;
        }
        if (!node || typeof node !== 'object') {
            continue;
        }
        if (typeof node.__typename === 'string' && node.__typename) {
            found.add(node.__typename);
        }
        for (const value of Object.values(node)) {
            if (value && typeof value === 'object') {
                stack.push(value);
            }
        }
    }
    return [...found].sort();
};
exports.collectTypenames = collectTypenames;
const decodeAIRich = (msg) => {
    const message = msg?.message ?? msg;
    const rich = message?.botForwardedMessage?.message?.richResponseMessage ??
        message?.botForwardedMessage?.richResponseMessage ??
        message?.richResponseMessage;
    if (!rich) {
        return null;
    }
    let unified = null;
    const data = rich.unifiedResponse?.data;
    if (data) {
        try {
            unified = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
        }
        catch {
            unified = null;
        }
    }
    const sections = Array.isArray(unified?.sections) ? unified.sections : [];
    const footerSections = Array.isArray(unified?.footer_sections) ? unified.footer_sections : [];
    const embeddedScreens = Array.isArray(unified?.embedded_screens) ? unified.embedded_screens : [];
    const readPrimitives = (section) => {
        const view = section?.view_model;
        if (Array.isArray(view?.primitives))
            return view.primitives;
        if (view?.primitive)
            return [view.primitive];
        return [];
    };
    return {
        responseId: unified?.response_id,
        layouts: sections.map(section => String(section?.view_model?.__typename ?? '').replace(/^GenAI(.*)LayoutViewModel$/, '$1')),
        typenames: [...new Set(sections.flatMap(section => readPrimitives(section).map(primitive => primitive?.__typename).filter(Boolean)))],
        footerTypenames: [...new Set(footerSections.flatMap(section => readPrimitives(section).map(primitive => primitive?.__typename).filter(Boolean)))],
        allTypenames: (0, exports.collectTypenames)(unified),
        sections,
        footerSections,
        embeddedScreens,
        embeddedTabs: embeddedScreens.flatMap(exports.readEmbeddedTabs),
        embeddedSections: embeddedScreens.flatMap(exports.readEmbeddedSections),
        submessages: rich.submessages ?? [],
        unified
    };
};
exports.decodeAIRich = decodeAIRich;
const A2UI_TEXT_KEYS = Object.freeze(['text', 'label', 'title']);
const readPrimitiveText = (primitive) => {
    if (!primitive || typeof primitive !== 'object') {
        return '';
    }
    if (typeof primitive.text === 'string') {
        return primitive.text;
    }
    if (typeof primitive.title === 'string') {
        return primitive.title;
    }
    return '';
};
const readA2UIText = (components) => components
    .filter(component => component?.component === 'Text' || component?.component === 'Heading')
    .map(component => A2UI_TEXT_KEYS.map(key => component[key]).find(value => typeof value === 'string') ?? '')
    .filter(Boolean);
const parseBloksParams = (data) => {
    if (!data || typeof data !== 'string') {
        return null;
    }
    try {
        return JSON.parse(data);
    }
    catch {
        return null;
    }
};
const readRichMessage = (msg) => {
    const raw = msg?.message ?? msg;
    if (!raw || typeof raw !== 'object') {
        return null;
    }
    const content = (0, messages_js_1.extractMessageContent)(raw) ?? raw;
    const rich = (0, exports.decodeAIRich)(raw);
    const widget = (0, exports.decodeBloksWidget)(raw);
    const interactive = content?.interactiveMessage ??
        raw?.interactiveMessage ??
        raw?.viewOnceMessage?.message?.interactiveMessage ??
        raw?.viewOnceMessageV2?.message?.interactiveMessage;
    if (!rich && !widget && !interactive) {
        return null;
    }
    const buttons = (interactive?.nativeFlowMessage?.buttons ?? []).map(button => {
        let params = null;
        try {
            params = button?.buttonParamsJson ? JSON.parse(button.buttonParamsJson) : null;
        }
        catch {
            params = null;
        }
        return { name: button?.name ?? '', params };
    });
    const isA2UIWidget = widget?.type === exports.BLOKS_A2UI_TYPE;
    const sectionPrimitives = sections => sections.flatMap(section => {
        const view = section?.view_model;
        if (Array.isArray(view?.primitives))
            return view.primitives;
        return view?.primitive ? [view.primitive] : [];
    });
    const primitives = sectionPrimitives(rich?.sections ?? []);
    const embeddedPrimitives = sectionPrimitives(rich?.embeddedSections ?? []);
    const richBloks = primitives.find(primitive => primitive?.__typename === 'FOABloksPrimitive' && primitive?.type === exports.BLOKS_A2UI_TYPE);
    const a2uiParams = isA2UIWidget ? widget.params : parseBloksParams(richBloks?.data);
    const surface = a2uiParams?.createSurface;
    const a2uiComponents = Array.isArray(surface?.components) ? surface.components : [];
    const a2uiElement = !surface && a2uiParams && typeof a2uiParams === 'object' ? a2uiParams : undefined;
    const isA2UI = isA2UIWidget || !!richBloks;
    const a2uiTextLines = readA2UIText(a2uiComponents);
    const bodyText = interactive?.body?.text ?? '';
    const widgetFallback = widget?.fallback ?? '';
    const bodyDuplicatesWidget = bodyText !== '' && bodyText === widgetFallback;
    const lines = [
        ...primitives.filter(primitive => primitive !== richBloks).map(readPrimitiveText),
        ...a2uiTextLines,
        bodyDuplicatesWidget && a2uiTextLines.length ? '' : bodyText,
        interactive?.footer?.text ?? ''
    ].filter(Boolean);
    const kind = isA2UI ? 'a2ui' : widget ? 'bloks' : rich ? 'airich' : 'interactive';
    return trimEmpty({
        kind,
        text: lines.join('\n'),
        title: raw?.messageContextInfo?.botMetadata?.messageDisclaimerText || interactive?.header?.title || '',
        buttons,
        html: [...primitives, ...embeddedPrimitives].filter(p => typeof p?.payload === 'string').map(p => p.payload),
        typenames: rich?.typenames ?? [],
        sections: rich?.sections ?? [],
        footerSections: rich?.footerSections ?? [],
        embeddedScreens: rich?.embeddedScreens ?? [],
        embeddedTabs: rich?.embeddedTabs ?? [],
        submessages: rich?.submessages ?? [],
        responseId: rich?.responseId,
        a2ui: isA2UI
            ? trimEmpty({
                surfaceId: surface?.surfaceId,
                root: surface?.root,
                catalogId: surface?.catalogId,
                version: a2uiParams?.version,
                type: a2uiParams?.type,
                components: a2uiComponents.length ? a2uiComponents : undefined,
                element: a2uiElement
            })
            : undefined,
        bloks: widget ? { type: widget.type, uuid: widget.uuid, fallback: widget.fallback, params: widget.params } : undefined
    });
};
exports.readRichMessage = readRichMessage;
