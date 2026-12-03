"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.actionListRow = exports.compactEntitySection = exports.commentSection = exports.reminderSection = exports.videoSection = exports.sportsSection = exports.timestampPlaceholderSection = exports.locationPermissionSection = exports.mapSection = exports.placeItem = exports.customSection = exports.UnifiedResponseMessageGroupKind = exports.UnifiedResponseSectionType = exports.InformTreatmentRenderingType = exports.FollowUpSuggestionCategory = exports.CodeBlockType = exports.ImageAssetQueryStatus = exports.AddonActionAlignment = exports.MediaVerticalAlignment = exports.MediaHorizontalAlignment = exports.MediaShape = exports.ThreadSurfingActionType = exports.ThreadSurfingEntityType = exports.MultipleResponseLayoutType = exports.WidgetCtaState = exports.WidgetCtaKind = exports.CalendarEventState = exports.CalendarEventOperation = exports.AccountLinkingStatus = exports.AccountLinkingIntegration = exports.ProfessionalConsentStatus = exports.OrchestratorSearchEngine = exports.SearchPlannerStepStatus = exports.ProductSourceType = exports.PostOrientation = exports.PostType = exports.SourceApp = exports.SocialEntityItemType = exports.ActionListRowType = exports.CompactEntityActionType = exports.CompactEntityType = exports.SportsSeasonType = exports.SportsGameStatus = exports.SportsLeague = exports.ClippyArtifactType = exports.PlacePriceLevel = exports.PlaceOpeningStatus = exports.PlaceDetailsItemType = exports.MapItemMarkerType = exports.MapQueryStatus = void 0;
exports.forwardRichResponse = exports.verifyRichResponseSignature = exports.readSignedRichResponse = exports.fusedComparisonSection = exports.fusedComparisonRow = exports.fusedComparisonColumn = exports.fusedComparisonCta = exports.actionGroupSection = exports.actionGroupButton = exports.quizSection = exports.quizQuestion = exports.quotaUpsellSection = exports.quotaUpsellButton = exports.QuotaUpsellMeterUsageType = exports.addonActionSection = exports.bloomCardSection = exports.multipleResponseSection = exports.sideBySideSurveyItem = exports.productEntityItem = exports.placeEntityItem = exports.socialEntityItem = exports.threadSurfingItem = exports.contextualSourcesSection = exports.mediaGridSection = exports.mediaItem = exports.chainingSuggestionSection = exports.calendarWidgetSection = exports.calendarEvent = exports.accountLinkingSection = exports.accountLinkingApp = exports.professionalConsentSection = exports.transparencySection = exports.transparencySignal = exports.searchAdSection = exports.chainOfThoughtSection = exports.plannerSnippetSection = exports.searchResultV2Section = exports.searchPlannerSection = exports.plannerStep = exports.actionListSection = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const index_js_1 = require("./index.js");
const extras_js_1 = require("./extras.js");
const messages_js_1 = require("../Utils/messages.js");
const bot_signature_js_1 = require("./bot-signature.js");
exports.MapQueryStatus = Object.freeze({ FETCHING: 'FETCHING', FETCHED: 'FETCHED', FAILED: 'FAILED' });
exports.MapItemMarkerType = Object.freeze({ PIN: 'PIN', RADIUS: 'RADIUS' });
exports.PlaceDetailsItemType = Object.freeze({ PLACE: 'PLACE', MARKETPLACE_LISTING: 'MARKETPLACE_LISTING' });
exports.PlaceOpeningStatus = Object.freeze({ OPEN: 'OPEN', CLOSED: 'CLOSED' });
exports.PlacePriceLevel = Object.freeze({ CHEAP: 'CHEAP', MODERATE: 'MODERATE', EXPENSIVE: 'EXPENSIVE', SPLURGE: 'SPLURGE' });
exports.ClippyArtifactType = Object.freeze({ MINI_APP: 'MINI_APP', STATIC_HTML: 'STATIC_HTML' });
exports.SportsLeague = Object.freeze({ NFL: 'NFL', EURO: 'EURO', WORLD_CUP: 'WORLD_CUP' });
exports.SportsGameStatus = Object.freeze({ SCHEDULED: 'SCHEDULED', LIVE: 'LIVE', FINAL: 'FINAL' });
exports.SportsSeasonType = Object.freeze({ PRESEASON: 'PRESEASON', REGULAR: 'REGULAR', POSTSEASON: 'POSTSEASON' });
exports.CompactEntityType = Object.freeze({
    PERSON: 'PERSON',
    PAGE: 'PAGE',
    GROUP: 'GROUP',
    INSTAGRAM_ACCOUNT: 'INSTAGRAM_ACCOUNT',
    CALENDAR_EVENT: 'CALENDAR_EVENT'
});
exports.CompactEntityActionType = Object.freeze({
    FOLLOW: 'FOLLOW',
    UNFOLLOW: 'UNFOLLOW',
    JOIN: 'JOIN',
    LEAVE: 'LEAVE',
    MESSAGE: 'MESSAGE',
    VIEW_DETAILS: 'VIEW_DETAILS'
});
exports.ActionListRowType = Object.freeze({ ACTION: 'ACTION', NAVIGATION: 'NAVIGATION' });
exports.SocialEntityItemType = Object.freeze({
    FB_PROFILE: 'FB_PROFILE',
    FB_PAGE: 'FB_PAGE',
    FB_GROUP: 'FB_GROUP',
    IG_PROFILE: 'IG_PROFILE',
    THREADS_PROFILE: 'THREADS_PROFILE'
});
exports.SourceApp = Object.freeze({ FACEBOOK: 'FACEBOOK', INSTAGRAM: 'INSTAGRAM', THREADS: 'THREADS' });
exports.PostType = Object.freeze({ PAGE_POST: 'PAGE_POST', GROUP_POST: 'GROUP_POST' });
exports.PostOrientation = Object.freeze({ PORTRAIT: 'PORTRAIT', LANDSCAPE: 'LANDSCAPE' });
exports.ProductSourceType = Object.freeze({ CATALOG: 'CATALOG', MARKETPLACE: 'MARKETPLACE' });
exports.SearchPlannerStepStatus = Object.freeze({
    PLANNED: 'PLANNED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    STOPPED: 'STOPPED'
});
exports.OrchestratorSearchEngine = Object.freeze({
    BING: 'BING',
    BRAVE: 'BRAVE',
    GOOGLE: 'GOOGLE',
    HELP_CENTER: 'HELP_CENTER',
    IN_HOUSE: 'IN_HOUSE',
    KSS: 'KSS',
    MASE: 'MASE'
});
exports.ProfessionalConsentStatus = Object.freeze({ ALLOWED: 'ALLOWED', NEEDS_CONSENT: 'NEEDS_CONSENT' });
exports.AccountLinkingIntegration = Object.freeze({
    APPLE_HEALTH: 'APPLE_HEALTH',
    GMAIL: 'GMAIL',
    GOOGLE_CALENDAR: 'GOOGLE_CALENDAR',
    GOOGLE_CONTACTS: 'GOOGLE_CONTACTS',
    GOOGLE_DRIVE: 'GOOGLE_DRIVE',
    GOOGLE_HEALTH_CONNECT: 'GOOGLE_HEALTH_CONNECT',
    OUTLOOK_CALENDAR: 'OUTLOOK_CALENDAR',
    OUTLOOK_CONTACTS: 'OUTLOOK_CONTACTS',
    OUTLOOK_MAIL: 'OUTLOOK_MAIL'
});
exports.AccountLinkingStatus = Object.freeze({ INITIATED: 'INITIATED', LINKED: 'LINKED', UNLINKED: 'UNLINKED' });
exports.CalendarEventOperation = Object.freeze({ CREATE: 'CREATE', UPDATE: 'UPDATE', DELETE: 'DELETE' });
exports.CalendarEventState = Object.freeze({ PENDING: 'PENDING', CONFIRMED: 'CONFIRMED', CANCELLED: 'CANCELLED' });
exports.WidgetCtaKind = Object.freeze({ CONFIRM: 'CONFIRM', CANCEL: 'CANCEL', OTHER: 'OTHER' });
exports.WidgetCtaState = Object.freeze({ PENDING: 'PENDING', CONFIRMED: 'CONFIRMED', CANCELLED: 'CANCELLED' });
exports.MultipleResponseLayoutType = Object.freeze({ IN_THREAD: 'IN_THREAD', BOTTOM_SHEET: 'BOTTOM_SHEET' });
exports.ThreadSurfingEntityType = Object.freeze({
    CELEBRITY: 'CELEBRITY',
    INFO_TERM: 'INFO_TERM',
    MOVIE: 'MOVIE',
    RESTAURANT: 'RESTAURANT',
    SPORTS_TEAM: 'SPORTS_TEAM',
    TV_SHOWS: 'TV_SHOWS'
});
exports.ThreadSurfingActionType = Object.freeze({ AI_LOOKUP: 'AI_LOOKUP', CONTEXTUAL_MENU: 'CONTEXTUAL_MENU' });
exports.MediaShape = Object.freeze({ CIRCLE: 'CIRCLE', SQUARE: 'SQUARE', VERTICAL: 'VERTICAL' });
exports.MediaHorizontalAlignment = Object.freeze({ START: 'START', END: 'END' });
exports.MediaVerticalAlignment = Object.freeze({ TOP: 'TOP', CENTER: 'CENTER' });
exports.AddonActionAlignment = Object.freeze({ START: 'START', END: 'END' });
exports.ImageAssetQueryStatus = Object.freeze({ FETCHING: 'FETCHING', FETCHED: 'FETCHED', FAILED: 'FAILED' });
exports.CodeBlockType = Object.freeze({
    DEFAULT: 'DEFAULT',
    COMMENT: 'COMMENT',
    KEYWORD: 'KEYWORD',
    METHOD: 'METHOD',
    NUMBER: 'NUMBER',
    STR: 'STR'
});
exports.FollowUpSuggestionCategory = Object.freeze({
    ADD: 'ADD',
    ANIMATE: 'ANIMATE',
    FRAME: 'FRAME',
    LIGHT: 'LIGHT',
    OTHER: 'OTHER',
    RETOUCH: 'RETOUCH',
    SCENE: 'SCENE',
    STYLE: 'STYLE'
});
exports.InformTreatmentRenderingType = Object.freeze({
    GEOBLOCK: 'GEOBLOCK',
    MEDIA_LABEL: 'MEDIA_LABEL',
    POST_COVER: 'POST_COVER',
    POST_LABEL: 'POST_LABEL',
    WARNING_SCREENS: 'WARNING_SCREENS'
});
exports.UnifiedResponseSectionType = Object.freeze({ REASONING: 'REASONING', RESPONDING: 'RESPONDING' });
exports.UnifiedResponseMessageGroupKind = Object.freeze({ COMMENTARY: 'COMMENTARY', PRIMARY_RESPONSE: 'PRIMARY_RESPONSE' });
const trimEmpty = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined) {
            delete object[key];
        }
    }
    return object;
};
const typed = (typename, fields) => trimEmpty({ ...fields, __typename: typename });
const layoutSection = (name, data, viewModelFields = {}) => {
    const section = index_js_1.AIRich.newLayout(name, data);
    Object.assign(section.view_model, trimEmpty({ ...viewModelFields }));
    return section;
};
const url = (value, fallback) => (value === undefined ? undefined : { url: value, url_fallback: fallback ?? value });
const customSection = (typename, fields = {}, { layout = 'Single' } = {}) => {
    if (typeof typename !== 'string' || !typename) {
        throw new TypeError('customSection needs a __typename, that is the only thing the client dispatches on');
    }
    return index_js_1.AIRich.newLayout(layout, typed(typename, fields));
};
exports.customSection = customSection;
const placeItem = ({ id, name, description, imageUrl, itemType = exports.PlaceDetailsItemType.PLACE, categoryId, categoryName, priceLevel, openingStatus, openingHours, rating, latitude, longitude, streetAddress, street, locality, region, country, postalCode, timezone, marketplace } = {}) => typed('GenAIPlaceDetailsItem', {
    id: id === undefined ? undefined : String(id),
    name,
    description,
    image_url: imageUrl,
    item_type: itemType,
    category: categoryId === undefined && categoryName === undefined
        ? undefined
        : typed('GenAIPlaceDetailsItemCategory', { category_id: categoryId, display_name: categoryName }),
    price_level: priceLevel,
    opening_status: openingStatus,
    opening_hours: openingHours?.map(hours => typed('GenAIPlaceDetailsItemOpeningHours', {
        day: hours.day,
        time: hours.time,
        open: hours.open === undefined ? undefined : typed('GenAIPlaceDetailsItemOpeningHoursTime', { time: hours.open }),
        close: hours.close === undefined ? undefined : typed('GenAIPlaceDetailsItemOpeningHoursTime', { time: hours.close })
    })),
    rating: rating === undefined ? undefined : typed('GenAIPlaceDetailsItemRating', { avg_rating: Number(rating) }),
    address: trimEmpty({
        latitude,
        longitude,
        street_address: streetAddress,
        street,
        locality,
        region,
        country,
        postal_code: postalCode,
        timezone
    }),
    marketplace_metadata: marketplace === undefined
        ? undefined
        : typed('GenAIMarketplaceMetadata', {
            price: marketplace.price,
            sale_price: marketplace.salePrice,
            is_unavailable: marketplace.unavailable
        })
});
exports.placeItem = placeItem;
const mapSection = ({ items = [], motivation, staticMapUrl, staticMapDarkUrl, queryStatus = exports.MapQueryStatus.FETCHED } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIMapPrimitive', {
    map_query_status: queryStatus,
    static_map: staticMapUrl === undefined
        ? undefined
        : typed('GenAIMapItemStaticMap', { default_url: staticMapUrl, dark_theme_url: staticMapDarkUrl ?? staticMapUrl }),
    items,
    motivation
}));
exports.mapSection = mapSection;
const locationPermissionSection = (placeholder = '') => index_js_1.AIRich.newLayout('Single', typed('GenAILocationPermissionPrimitive', { placeholder }));
exports.locationPermissionSection = locationPermissionSection;
const timestampPlaceholderSection = (placeholder = '') => index_js_1.AIRich.newLayout('Single', typed('GenAITimestampPlaceholderPrimitive', { placeholder }));
exports.timestampPlaceholderSection = timestampPlaceholderSection;
const sportsTeam = (team = {}) => typed('GenAISportsTeam', {
    name: team.name,
    abbreviation: team.abbreviation,
    country_code: team.countryCode,
    icon: team.icon === undefined ? undefined : typed('GenAISportsTeamIcon', { image: url(team.icon, team.iconFallback) })
});
const sportsRecord = (record) => (record === undefined
    ? undefined
    : typed('GenAISportsTeamRecord', { wins: record.wins, losses: record.losses, ties: record.ties }));
const sportsSection = ({ gameId, league = exports.SportsLeague.NFL, status = exports.SportsGameStatus.SCHEDULED, statusDetail, startTime, venue, group, groupName, homeTeam, awayTeam, homeScore, awayScore, homeRecord, awayRecord, seasonType, week, contentTypename = 'GenAIAmericanFootballGameContent' } = {}) => {
    if (!gameId) {
        throw new TypeError('sportsSection requires gameId, the widget is keyed on it');
    }
    return index_js_1.AIRich.newLayout('Single', typed('GenAISportsWidgetPrimitive', {
        game_id: String(gameId),
        league,
        status,
        status_detail: statusDetail,
        start_time_utc_seconds: startTime === undefined ? undefined : Number(startTime),
        venue: venue === undefined
            ? undefined
            : typed('GenAISportsVenue', { name: venue.name, city: venue.city, state: venue.state, country: venue.country }),
        group: group === undefined && groupName === undefined
            ? undefined
            : typed('GenAISportsGroup', { group_name: groupName ?? group }),
        content: typed(contentTypename, {
            home_team: homeTeam === undefined ? undefined : sportsTeam(homeTeam),
            away_team: awayTeam === undefined ? undefined : sportsTeam(awayTeam),
            home_score: homeScore,
            away_score: awayScore,
            home_record: sportsRecord(homeRecord),
            away_record: sportsRecord(awayRecord),
            season_type: seasonType,
            week
        })
    }));
};
exports.sportsSection = sportsSection;
const videoSection = ({ postId, title, url: reelsUrl, thumbnailUrl, creator, avatarUrl, contentHash, likes, comments, shares, isVerified, sourceApp, progressiveUrls = [], dashManifests = [] } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIVideoPrimitive', {
    post_id: postId === undefined ? undefined : String(postId),
    reels_title: title,
    reels_url: reelsUrl,
    thumbnail_url: thumbnailUrl,
    creator,
    avatar_url: avatarUrl,
    content_hash: contentHash,
    likes_count: likes,
    comments_count: comments,
    shares_count: shares,
    is_verified: isVerified,
    source_app: sourceApp,
    video_delivery_response: typed('GenAIVideoDeliveryResponse', {
        progressive_urls: progressiveUrls.map(value => typed('GenAIProgressiveUrlResponse', { progressive_url: value })),
        dash_manifests: dashManifests.map(value => typed('GenAIDashManifestResponse', { manifest_xml: value }))
    })
}));
exports.videoSection = videoSection;
const reminderSection = ({ reminderId, title, triggerType, triggerTime, createTime, isDeleted, thumbnailUrl, fullSizeUrl, mediaKey } = {}) => {
    if (!reminderId) {
        throw new TypeError('reminderSection requires reminderId');
    }
    return index_js_1.AIRich.newLayout('Single', typed('GenAIReminderPrimitive', {
        reminder_id: String(reminderId),
        title,
        trigger_type: triggerType,
        trigger_time: triggerTime,
        create_time: createTime,
        is_deleted: isDeleted,
        thumbnail_url: thumbnailUrl,
        full_size_url: fullSizeUrl,
        reminder_media_key: mediaKey
    }));
};
exports.reminderSection = reminderSection;
const commentSection = ({ text, url: commentUrl, actorName, profileImage, subtitle, likes, replies, isVerified } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAICommentPrimitive', {
    comment_text: text,
    comment_url: commentUrl,
    actor_name: actorName,
    profile_image: profileImage,
    subtitle,
    likes_count: likes,
    replies_count: replies,
    is_verified: isVerified
}));
exports.commentSection = commentSection;
const compactEntitySection = ({ title, subtitle, secondarySubtitle, image, entityId, entityUrl, entityType = exports.CompactEntityType.PERSON, actionType, isVerified } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAICompactEntityPrimitive', {
    title,
    subtitle,
    secondary_subtitle: secondarySubtitle,
    image,
    entity_id: entityId === undefined ? undefined : String(entityId),
    entity_url: entityUrl,
    entity_type: entityType,
    action_type: actionType,
    is_verified: isVerified
}));
exports.compactEntitySection = compactEntitySection;
const actionListRow = ({ title, subtitle, action, icon, url: rowUrl, rowType = exports.ActionListRowType.ACTION } = {}) => typed('GenAIActionListRow', {
    title,
    subtitle,
    action,
    icon,
    url: rowUrl,
    row_type: rowType
});
exports.actionListRow = actionListRow;
const actionListSection = (rows = []) => index_js_1.AIRich.newLayout('Single', typed('GenAIActionListPrimitive', { rows }));
exports.actionListSection = actionListSection;
const plannerFields = ({ sources = [], steps = [], queryUrl, queryFavicon, searchEngine, facepileFavicons = [], responseId } = {}) => ({
    response_id: responseId,
    sources,
    steps,
    query_url: queryUrl,
    query_favicon: queryFavicon,
    search_engine: searchEngine,
    facepile_favicons: facepileFavicons
});
const plannerStep = ({ title, instruction, status = exports.SearchPlannerStepStatus.PLANNED } = {}) => typed('GenAISearchPlannerStep', {
    title,
    status,
    instruction: instruction === undefined
        ? undefined
        : typed('GenAISearchPlannerInstruction', { text: instruction })
});
exports.plannerStep = plannerStep;
const searchPlannerSection = (options = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAISearchPlannerStepsPrimitive', plannerFields(options)));
exports.searchPlannerSection = searchPlannerSection;
const searchResultV2Section = (options = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAISearchResultV2Primitive', plannerFields(options)));
exports.searchResultV2Section = searchResultV2Section;
const plannerSnippetSection = ({ header, currentStep, totalSteps, status = exports.SearchPlannerStepStatus.IN_PROGRESS } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAISearchPlannerStepSnippetPrimitive', {
    header,
    current_step: currentStep,
    total_steps: totalSteps,
    status
}));
exports.plannerSnippetSection = plannerSnippetSection;
const chainOfThoughtSection = ({ header, subtitle, plannerState, imageArtifacts, text } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIChainOfThoughtStepPrimitive', {
    header,
    subtitle,
    planner_state: plannerState,
    image_artifacts: imageArtifacts,
    markdown_text: text === undefined ? undefined : typed('GenAIChainOfThoughtStepMarkdownText', { text })
}));
exports.chainOfThoughtSection = chainOfThoughtSection;
const searchAdSection = ({ storyId, actorName, actorImageUrl, imageUrl, message } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAISearchAdPrimitive', {
    story_id: storyId === undefined ? undefined : String(storyId),
    actor_name: actorName,
    actor_image_url: actorImageUrl,
    image_url: imageUrl,
    message
}));
exports.searchAdSection = searchAdSection;
const transparencySignal = ({ id, signalType, value, memory } = {}) => typed('GenAIP13nUiSignalValue', {
    id: id === undefined ? undefined : String(id),
    signal_type: signalType,
    value,
    memory
});
exports.transparencySignal = transparencySignal;
const transparencySection = ({ annotation, signals = [], responseId } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIP13NTransparencyPrimitive', {
    annotation,
    signals: typed('GenAIP13nUiSignals', { signals }),
    response_id: responseId
}));
exports.transparencySection = transparencySection;
const professionalConsentSection = ({ title, body, status = exports.ProfessionalConsentStatus.NEEDS_CONSENT, providerLabel, providerIconUrl, ctaLabel, allowedLabel, allowedCtaLabel, allowedProviderLabel, allowedDescription, description, primaryLabel, secondaryLabel, subtitle, originalPrompt, learnMoreLabel, learnMoreUrl } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIProfessionalConsentPrimitive', {
    title,
    body,
    subtitle,
    description,
    status,
    provider_label: providerLabel,
    provider_icon_url: providerIconUrl,
    cta_label: ctaLabel,
    allowed_label: allowedLabel,
    allowed_cta_label: allowedCtaLabel,
    allowed_provider_label: allowedProviderLabel,
    allowed_description: allowedDescription,
    primary_label: primaryLabel,
    secondary_label: secondaryLabel,
    original_prompt: originalPrompt,
    learn_more_label: learnMoreLabel,
    learn_more_url: learnMoreUrl
}));
exports.professionalConsentSection = professionalConsentSection;
const accountLinkingApp = ({ label, integrationFbid, integrationSlug, iconUrl } = {}) => typed('GenAI3PAccountLinkingBottomsheetAppItem', {
    label,
    integration_fbid: integrationFbid === undefined ? undefined : String(integrationFbid),
    integration_slug: integrationSlug,
    icon_url: iconUrl
});
exports.accountLinkingApp = accountLinkingApp;
const accountLinkingSection = ({ title, subtitle, imageUrl, ctaLabel, ctaUrl, originalPrompt, integrationType = exports.AccountLinkingIntegration.GOOGLE_CALENDAR, integrationStatus = exports.AccountLinkingStatus.UNLINKED, integrationId, apps } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAI3PAccountLinkingUpsellPrimitive', {
    title,
    subtitle,
    image_url: imageUrl,
    cta_label: ctaLabel,
    cta_url: ctaUrl,
    original_prompt: originalPrompt,
    integration_type: integrationType,
    integration_status: integrationStatus,
    integration_id: integrationId === undefined ? undefined : String(integrationId),
    bottomsheet: apps === undefined ? undefined : typed('GenAI3PAccountLinkingBottomsheet', { apps })
}));
exports.accountLinkingSection = accountLinkingSection;
const calendarEvent = ({ title, startTime, endTime, location, description, recurrenceText, deeplink, attendees = [] } = {}) => typed('GenAI3PExtCalendarEventItem', {
    title,
    start_time: startTime,
    end_time: endTime,
    location,
    description,
    recurrence_text: recurrenceText,
    deeplink,
    attendees: attendees.map(attendee => typed('GenAI3PExtCalendarAttendee', {
        email: attendee.email,
        display_name: attendee.displayName ?? attendee.name
    }))
});
exports.calendarEvent = calendarEvent;
const calendarWidgetSection = ({ title, iconUrls = [], sections = [], ctas = [], toast } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAI3PExtWidgetPrimitive', {
    header: typed('GenAI3PExtWidgetStandardHeader', { title, leading_items: iconUrls }),
    sections: sections.map(section => typed('GenAI3PExtCalendarDateSection', {
        date: section.date,
        events: typed('GenAI3PExtCalendarEventList', { events: section.events ?? [] })
    })),
    ctas: ctas.map(cta => typed('GenAI3PExtWidgetCTA', {
        label: cta.label,
        kind: cta.kind ?? exports.WidgetCtaKind.CONFIRM,
        state: cta.state ?? exports.WidgetCtaState.PENDING,
        tool_call_id: cta.toolCallId,
        tool_name: cta.toolName,
        analytics_action: cta.analyticsAction
    })),
    toast: toast === undefined ? undefined : typed('GenAI3PExtWidgetToast', { label: toast })
}));
exports.calendarWidgetSection = calendarWidgetSection;
const chainingSuggestionSection = ({ promptText, title, imageUri, externalConversationId, topic, cardId } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIChainingSuggestionPrimitive', {
    prompt_text: promptText,
    title,
    image_uri: imageUri,
    external_conversation_id: externalConversationId,
    topic,
    card_id: cardId
}));
exports.chainingSuggestionSection = chainingSuggestionSection;
const mediaItem = ({ previewUrl, fullUrl, darkPreviewUrl, darkFullUrl, source, contentHash, assetQueryStatus = exports.ImageAssetQueryStatus.FETCHED, followUpPills = [] } = {}) => typed('GenAIMediaItem', {
    preview_image: url(previewUrl),
    full_image: url(fullUrl),
    dark_mode_preview_image: url(darkPreviewUrl),
    dark_mode_full_image: url(darkFullUrl),
    source,
    content_hash: contentHash,
    asset_query_status: assetQueryStatus,
    follow_up_pills: followUpPills.map(pill => typed('GenAIFollowUpSuggestionPillPrimitive', {
        prompt_text: typeof pill === 'string' ? pill : pill.promptText,
        category: typeof pill === 'string' ? exports.FollowUpSuggestionCategory.OTHER : pill.category ?? exports.FollowUpSuggestionCategory.OTHER
    }))
});
exports.mediaItem = mediaItem;
const mediaGridSection = (items = []) => index_js_1.AIRich.newLayout('Grid', items);
exports.mediaGridSection = mediaGridSection;
const contextualSourcesSection = (sources = []) => index_js_1.AIRich.newLayout('Single', typed('GenAIContextualSourcesViewModel', {
    contextual_sources: sources.map(source => trimEmpty({
        uri: source.uri ?? source.url,
        display_name: source.displayName ?? source.title,
        favicon_uri: source.favicon
    }))
}));
exports.contextualSourcesSection = contextualSourcesSection;
const threadSurfingItem = ({ entity, entityType = exports.ThreadSurfingEntityType.INFO_TERM, prompts = [] } = {}) => typed('GenAIThreadSurfingItem', {
    entity,
    entity_type: entityType,
    prompts: prompts.map((prompt, index) => typed('GenAIThreadSurfingPrompt', {
        prompt: typeof prompt === 'string' ? prompt : prompt.prompt,
        prompt_id: typeof prompt === 'string' ? String(index) : String(prompt.promptId ?? index)
    }))
});
exports.threadSurfingItem = threadSurfingItem;
const socialEntityItem = ({ entityId, name, fullName, pictureUrl, entityUrl, entityType, isVerified } = {}) => typed('GenAISocialEntityItem', {
    entity_id: entityId === undefined ? undefined : String(entityId),
    entity_name: name,
    entity_full_name: fullName,
    entity_picture_url: pictureUrl,
    entity_url: entityUrl,
    entity_type: entityType,
    is_verified: isVerified
});
exports.socialEntityItem = socialEntityItem;
const placeEntityItem = ({ placeId, name, imageUrl, motivation } = {}) => typed('GenAIPlaceEntityItem', {
    place_id: placeId === undefined ? undefined : String(placeId),
    name,
    image_url: imageUrl,
    motivation
});
exports.placeEntityItem = placeEntityItem;
const productEntityItem = ({ productId, title, productUrl, imageUrl, additionalImages = [], price, salePrice, brand, sourceType = exports.ProductSourceType.CATALOG, isUnavailable, adTrackingCode } = {}) => typed('GenAIProductEntityItem', {
    product_id: productId === undefined ? undefined : String(productId),
    title,
    product_url: productUrl,
    image: url(imageUrl),
    additional_images: additionalImages.map(value => url(value)),
    price,
    sale_price: salePrice,
    brand,
    source_type: sourceType,
    is_unavailable: isUnavailable,
    ad_tracking_code: adTrackingCode
});
exports.productEntityItem = productEntityItem;
const sideBySideSurveyItem = ({ surveyId, threadId, botId, responseOtid, responseTimestampMs, simonSessionFbid, tessaSessionFbid, testArmName } = {}) => typed('GenAISideBySideSurveyItem', {
    survey_id: surveyId === undefined ? undefined : String(surveyId),
    thread_id: threadId === undefined ? undefined : String(threadId),
    bot_id: botId === undefined ? undefined : String(botId),
    response_otid: responseOtid,
    response_timestamp_ms: responseTimestampMs,
    simon_session_fbid: simonSessionFbid,
    tessa_session_fbid: tessaSessionFbid,
    test_arm_name: testArmName
});
exports.sideBySideSurveyItem = sideBySideSurveyItem;
const multipleResponseSection = (responses = [], { layoutType = exports.MultipleResponseLayoutType.IN_THREAD, survey } = {}) => layoutSection('MultipleResponse', responses, { layout_type: layoutType, survey_metadata: survey });
exports.multipleResponseSection = multipleResponseSection;
const bloomCardSection = (primitives = []) => index_js_1.AIRich.newLayout('IGSuggestedBloomCard', primitives);
exports.bloomCardSection = bloomCardSection;
const ADDON_ACTION_UNSUPPORTED_PRIMITIVES = Object.freeze(['GenAIFooterActionPrimitive']);
const addonActionSection = (primitives = [], { actionType, alignment = exports.AddonActionAlignment.END } = {}) => {
    if (!Object.values(extras_js_1.AddonActionType).includes(actionType)) {
        throw new TypeError('addonActionSection actionType must be one of ' + Object.values(extras_js_1.AddonActionType).join(', '));
    }
    if (!Array.isArray(primitives) || primitives.length === 0) {
        throw new TypeError('addonActionSection needs at least one overlay button primitive; an empty AddonAction overlay force-closes the recipient');
    }
    for (const primitive of primitives) {
        if (primitive && ADDON_ACTION_UNSUPPORTED_PRIMITIVES.includes(primitive.__typename)) {
            throw new TypeError('addonActionSection cannot render ' + primitive.__typename + '; AddonAction is an overlay whose buttons need a label or icon, and this primitive leaves the button empty so the recipient force-closes. Forward a real Meta AI AddonAction with forwardRichResponse instead of synthesizing one');
        }
    }
    return layoutSection('AddonAction', primitives, { addon_action_type: actionType, addon_action_alignment: alignment });
};
exports.addonActionSection = addonActionSection;
exports.QuotaUpsellMeterUsageType = Object.freeze({ META_AI_THINK_HARD: 'META_AI_THINK_HARD' });
const quotaUpsellButton = ({ label, action, deeplink } = {}) => typed('GenAIMetaSubsQuotaUpsellButton', { label, action, deeplink });
exports.quotaUpsellButton = quotaUpsellButton;
const quotaUpsellSection = ({ title, body, bodyLine1, bodyLine2, meterUsageType, benefitType, buttons = [] } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIMetaSubsQuotaUpsellPrimitive', {
    title,
    body,
    body_line1: bodyLine1,
    body_line2: bodyLine2,
    meter_usage_type: meterUsageType,
    benefit_type: benefitType,
    buttons: buttons.length ? buttons : undefined
}));
exports.quotaUpsellSection = quotaUpsellSection;
const quizQuestion = ({ question, options = [], correctIndices = [], explanation, hints = [] } = {}) => typed('GenAIQuizQuestion', {
    question,
    options: options.length ? options : undefined,
    correct_indices: correctIndices.length ? correctIndices : undefined,
    explanation,
    hints: hints.length ? hints : undefined
});
exports.quizQuestion = quizQuestion;
const quizSection = ({ title, subject, questions = [] } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIQuizPrimitive', {
    title,
    subject,
    questions: questions.map(question => (question && question.__typename ? question : (0, exports.quizQuestion)(question)))
}));
exports.quizSection = quizSection;
const actionGroupButton = ({ actionId, clientActionId, label, deeplink, deeplinkUrl, androidDeeplinkUrl } = {}) => typed('GenAIActionButton', {
    action_id: actionId,
    client_action_id: clientActionId,
    label,
    deeplink,
    deeplink_url: deeplinkUrl,
    android_deeplink_url: androidDeeplinkUrl
});
exports.actionGroupButton = actionGroupButton;
const actionGroupSection = ({ groupId, recommendedActionId, buttons = [] } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIActionGroupPrimitive', {
    group_id: groupId,
    recommended_action_id: recommendedActionId,
    buttons: buttons.map(button => (button && button.__typename ? button : (0, exports.actionGroupButton)(button)))
}));
exports.actionGroupSection = actionGroupSection;
const fusedComparisonCta = ({ label, uri } = {}) => typed('GenAIFusedComparisonCTA', { label, uri });
exports.fusedComparisonCta = fusedComparisonCta;
const fusedComparisonColumn = ({ productId, title, productUrl, merchant, image, price, originalPrice, cta } = {}) => typed('GenAIFusedComparisonColumn', {
    product_id: productId === undefined ? undefined : String(productId),
    title,
    product_url: productUrl,
    merchant,
    image,
    price,
    original_price: originalPrice,
    cta: cta && cta.__typename ? cta : cta ? (0, exports.fusedComparisonCta)(cta) : undefined
});
exports.fusedComparisonColumn = fusedComparisonColumn;
const fusedComparisonRow = ({ label, cells = [] } = {}) => typed('GenAIFusedComparisonRow', {
    label,
    cells: cells.length ? cells : undefined
});
exports.fusedComparisonRow = fusedComparisonRow;
const fusedComparisonSection = ({ columns = [], rows = [], labelColumnIndex, pinLabelColumn } = {}) => index_js_1.AIRich.newLayout('Single', typed('GenAIFusedComparisonTablePrimitive', {
    columns: columns.map(column => (column && column.__typename ? column : (0, exports.fusedComparisonColumn)(column))),
    rows: rows.map(row => (row && row.__typename ? row : (0, exports.fusedComparisonRow)(row))),
    label_column_index: labelColumnIndex,
    pin_label_column: pinLabelColumn
}));
exports.fusedComparisonSection = fusedComparisonSection;
const toBytes = (value) => {
    if (value === undefined || value === null) {
        return undefined;
    }
    if (Buffer.isBuffer(value)) {
        return Buffer.from(value);
    }
    if (value instanceof Uint8Array) {
        return Buffer.from(value);
    }
    return Buffer.from(String(value), 'base64');
};
const richResponseOf = (msg) => {
    const message = msg?.message ?? msg;
    if (!message) {
        return { message: undefined, richResponseMessage: undefined };
    }
    const inner = message.botForwardedMessage?.message ?? message.botForwardedMessage ?? message;
    return { message, richResponseMessage: inner?.richResponseMessage };
};
const readSignedRichResponse = (msg) => {
    const { message, richResponseMessage } = richResponseOf(msg);
    if (!richResponseMessage) {
        return null;
    }
    const botMetadata = message.messageContextInfo?.botMetadata;
    const proofs = botMetadata?.verificationMetadata?.proofs ?? [];
    const proof = proofs.find(item => Number(item?.useCase) === bot_signature_js_1.BOT_SIGNATURE_USE_CASE_WA_BOT_MSG);
    const data = toBytes(richResponseMessage.unifiedResponse?.data);
    return {
        richResponseMessage,
        botMetadata,
        botJid: richResponseMessage.contextInfo?.forwardedAiBotMessageInfo?.botJid,
        unifiedResponseBytes: data,
        proof,
        hasProof: !!(proof?.signature?.length && proof?.certificateChain?.length && data?.length)
    };
};
exports.readSignedRichResponse = readSignedRichResponse;
const verifyRichResponseSignature = (msg, { at } = {}) => {
    const signed = (0, exports.readSignedRichResponse)(msg);
    if (!signed) {
        return { status: 'failed', reason: 'not a rich response' };
    }
    return (0, bot_signature_js_1.verifyBotSignature)({
        botJid: signed.botJid,
        unifiedResponseBytes: signed.unifiedResponseBytes,
        proof: signed.proof,
        at
    });
};
exports.verifyRichResponseSignature = verifyRichResponseSignature;
const forwardRichResponse = async (sock, jid, msg, { quoted, contextInfo, messageId, additionalNodes = [], forwardWrapper = true, ...options } = {}) => {
    const signed = (0, exports.readSignedRichResponse)(msg);
    if (!signed) {
        throw new TypeError('forwardRichResponse needs a message carrying a richResponseMessage');
    }
    const { richResponseMessage, botMetadata } = signed;
    const relayed = {
        ...structuredClone(richResponseMessage),
        unifiedResponse: signed.unifiedResponseBytes === undefined
            ? richResponseMessage.unifiedResponse
            : { data: signed.unifiedResponseBytes },
        contextInfo: {
            ...structuredClone(richResponseMessage.contextInfo ?? {}),
            ...(contextInfo ?? {}),
            ...(quoted
                ? {
                    stanzaId: quoted.key?.id ?? quoted.id,
                    participant: quoted.key?.participant ?? quoted.participant ?? quoted.key?.remoteJid,
                    quotedMessage: quoted.message ?? quoted
                }
                : {})
        }
    };
    const content = {
        ...(botMetadata ? { messageContextInfo: structuredClone(msg?.message?.messageContextInfo ?? msg?.messageContextInfo ?? {}) } : {}),
        ...index_js_1.AIRich.wrapRichResponse(relayed, forwardWrapper)
    };
    const built = (0, messages_js_1.generateWAMessageFromContent)(jid, content, { messageId, ...options });
    await sock.relayMessage(jid, built.message, { messageId: built.key.id, additionalNodes });
    return built;
};
exports.forwardRichResponse = forwardRichResponse;
