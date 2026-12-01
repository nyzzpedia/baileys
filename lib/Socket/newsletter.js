<<<<<<< HEAD
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeNewsletterSocket = exports.toNewsletterUserSettingInput = exports.toNewsletterServerIds = void 0;
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
const boom_1 = require("@hapi/boom");
const crypto_1 = require("crypto");
const index_js_1 = require("../../WAProto/index.js");
const index_js_2 = require("../Types/index.js");
const decode_wa_message_js_1 = require("../Utils/decode-wa-message.js");
const messages_media_js_1 = require("../Utils/messages-media.js");
const newsletter_status_js_1 = require("../Utils/newsletter-status.js");
const index_js_3 = require("../WABinary/index.js");
const groups_js_1 = require("./groups.js");
const mex_js_1 = require("./mex.js");
const NEWSLETTER_REACTION_SETTINGS = new Set(['ALL', 'BASIC', 'NONE', 'BLOCKLIST']);
const toNewsletterServerIds = (serverIds) => {
    const list = Array.isArray(serverIds) ? serverIds : [serverIds];
    if (!list.length) {
        throw new TypeError('a newsletter server id is required');
    }
    return list.map(id => (0, newsletter_status_js_1.toNewsletterServerId)(id));
};
exports.toNewsletterServerIds = toNewsletterServerIds;
const toNewsletterUserSettingInput = (jid, type, muted) => {
    if (typeof jid !== 'string' || !jid.endsWith('@newsletter')) {
        throw new TypeError(`${JSON.stringify(jid)} is not a newsletter jid`);
    }
    return {
        input: {
            newsletter_id: jid,
            type: type === 'FOLLOWER_NOTIFICATIONS' ? 'MUTE_FOLLOWER_ACTIVITY' : 'MUTE_ADMIN_ACTIVITY',
            value: muted ? 'ON' : 'OFF'
        }
    };
};
exports.toNewsletterUserSettingInput = toNewsletterUserSettingInput;
const parseNewsletterCreateResponse = (response) => {
    const { id, thread_metadata: thread, viewer_metadata: viewer } = response;
    return {
        id: id,
        owner: undefined,
        name: thread.name.text,
        creation_time: parseInt(thread.creation_time, 10),
        description: thread.description.text,
        invite: thread.invite,
        subscribers: parseInt(thread.subscribers_count, 10),
        verification: thread.verification,
        picture: {
            id: thread.picture?.id,
            directPath: thread.picture?.direct_path
        },
        mute_state: viewer.mute
    };
};
const parseNewsletterMetadata = (result) => {
    if (typeof result !== 'object' || result === null) {
        return null;
    }
    if ('id' in result && typeof result.id === 'string') {
        return result;
    }
    if ('result' in result && typeof result.result === 'object' && result.result !== null && 'id' in result.result) {
        return result.result;
    }
    return null;
};
const decodeNewsletterPlaintext = (plaintextNode) => {
    if (!plaintextNode?.content) {
        return undefined;
    }
    const buffer = typeof plaintextNode.content === 'string'
        ? Buffer.from(plaintextNode.content, 'binary')
        : Buffer.from(plaintextNode.content);
    return index_js_1.proto.Message.decode(buffer).toJSON();
};
const decodeNewsletterMessageNodes = (parentNode, newsletterJid, logger) => {
    const messages = [];
    for (const child of (0, index_js_3.getBinaryNodeChildren)(parentNode, 'message')) {
        const plaintextNode = (0, index_js_3.getBinaryNodeChild)(child, 'plaintext');
        if (!plaintextNode?.content) {
            continue;
        }
        try {
            const fullMessage = index_js_1.proto.WebMessageInfo.fromObject({
                key: {
                    remoteJid: newsletterJid,
                    id: child.attrs.id || child.attrs.server_id,
                    fromMe: child.attrs.is_sender === 'true'
                },
                message: decodeNewsletterPlaintext(plaintextNode),
                messageTimestamp: child.attrs.t ? +child.attrs.t : undefined
            }).toJSON();
            if (child.attrs.server_id) {
                fullMessage.key.server_id = child.attrs.server_id;
            }
            const meta = (0, decode_wa_message_js_1.extractNewsletterMessageMeta)(child);
            if (meta) {
                fullMessage.newsletterMeta = meta;
                if (meta.adminProfile?.name) {
                    fullMessage.pushName = meta.adminProfile.name;
                }
            }
            messages.push(fullMessage);
        }
        catch (error) {
            logger?.error?.({ error }, 'Failed to decode newsletter message');
        }
    }
    return messages;
};
const makeNewsletterSocket = (config) => {
    const sock = (0, groups_js_1.makeGroupsSocket)(config);
    const { query, generateMessageTag } = sock;
    const executeWMexQuery = (variables, queryId, dataPath) => {
        return (0, mex_js_1.executeWMexQuery)(variables, queryId, dataPath, query, generateMessageTag);
    };
    const fetchMyAddOns = async (options, type) => {
        const attrs = { limit: String(options.limit ?? 100) };
        if (type) {
            attrs.type = type;
        }
        if (options.jid) {
            attrs.jid = options.jid;
        }
        const result = await query({
            tag: 'iq',
            attrs: { id: generateMessageTag(), type: 'get', xmlns: 'newsletter', to: index_js_3.S_WHATSAPP_NET },
            content: [{ tag: 'my_addons', attrs, content: undefined }]
        });
        const addOns = (0, index_js_3.getBinaryNodeChild)(result, 'my_addons');
        if (!addOns) {
            return [];
        }
        return (0, index_js_3.getBinaryNodeChildren)(addOns, 'messages').map((group) => ({
            jid: group.attrs?.jid,
            messages: (0, index_js_3.getBinaryNodeChildren)(group, 'message').map((entry) => {
                const reaction = (0, index_js_3.getBinaryNodeChild)(entry, 'reaction');
                const votes = (0, index_js_3.getBinaryNodeChild)(entry, 'votes');
                return {
                    serverId: entry.attrs?.server_id ? Number(entry.attrs.server_id) : undefined,
                    reaction: reaction
                        ? { code: reaction.attrs?.code, t: reaction.attrs?.t ? Number(reaction.attrs.t) : undefined }
                        : undefined,
                    pollVote: votes
                        ? {
                            t: votes.attrs?.t ? Number(votes.attrs.t) : undefined,
                            hashes: (0, index_js_3.getBinaryNodeChildren)(votes, 'vote').map(vote => Buffer.from(vote.content ?? []).toString('hex'))
                        }
                        : undefined
                };
            })
        }));
    };
    const newsletterUpdate = async (jid, updates) => {
        const variables = {
            newsletter_id: jid,
            updates: {
                settings: null,
                ...updates
            }
        };
        return executeWMexQuery(variables, index_js_2.QueryIds.UPDATE_METADATA, 'xwa2_newsletter_update');
    };
    const newsletterUserSetting = async (jid, type, muted) => {
        const response = await executeWMexQuery((0, exports.toNewsletterUserSettingInput)(jid, type, muted), index_js_2.QueryIds.UPDATE_USER_SETTING, index_js_2.XWAPaths.xwa2_newsletter_update_user_setting);
        return {
            id: response?.id ?? jid,
            state: response?.state?.type
        };
    };
    return {
        ...sock,
        executeWMexQuery,
        newsletterCreate: async (name, description) => {
            const variables = {
                input: {
                    name,
                    description: description ?? null
                }
            };
            const rawResponse = await executeWMexQuery(variables, index_js_2.QueryIds.CREATE, index_js_2.XWAPaths.xwa2_newsletter_create);
            return parseNewsletterCreateResponse(rawResponse);
        },
        newsletterUpdate,
        newsletterSubscribers: async (jid, options = {}) => {
            const response = await executeWMexQuery({
                input: {
                    newsletter_id: jid,
                    count: options.count ?? 100
                }
            }, index_js_2.QueryIds.FOLLOWERS, index_js_2.XWAPaths.xwa2_newsletter_followers);
            return (response?.followers?.edges ?? []).map((edge) => ({
                id: edge?.node?.id,
                phoneNumber: edge?.node?.pn,
                displayName: edge?.node?.display_name,
                username: edge?.node?.username_info?.username,
                role: edge?.role,
                followTime: edge?.follow_time
            }));
        },
        newsletterSubscribed: async (options = {}) => {
            return executeWMexQuery({
                fetch_status_metadata: options.fetchStatusMetadata === true,
                fetch_wamo_sub: options.fetchWamoSub === true
            }, index_js_2.QueryIds.SUBSCRIBED, index_js_2.XWAPaths.xwa2_newsletter_subscribed);
        },
        newsletterMetadata: async (type, key, options = {}) => {
            const inputType = String(type).toUpperCase();
            const variables = {
                fetch_creation_time: options.fetchCreationTime ?? true,
                fetch_full_image: options.fetchFullImage ?? inputType !== 'INVITE',
                fetch_viewer_metadata: options.fetchViewerMetadata ?? true,
                fetch_pinned_messages: options.fetchPinnedMessages ?? false,
                fetch_status_metadata: options.fetchStatusMetadata ?? false,
                fetch_wamo_sub: options.fetchWamoSub ?? false,
                input: {
                    key,
                    type: inputType,
                    ...(options.viewRole ? { view_role: options.viewRole } : {})
                }
            };
            const result = await executeWMexQuery(variables, index_js_2.QueryIds.METADATA, index_js_2.XWAPaths.xwa2_newsletter_metadata);
            return parseNewsletterMetadata(result);
        },
        newsletterFollow: (jid) => {
            return executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.FOLLOW, index_js_2.XWAPaths.xwa2_newsletter_join_v2);
        },
        newsletterUnfollow: (jid) => {
            return executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.UNFOLLOW, index_js_2.XWAPaths.xwa2_newsletter_leave_v2);
        },
        newsletterUpdateUserSetting: (jid, type, value) => newsletterUserSetting(jid, type, value),
        newsletterMute: (jid) => newsletterUserSetting(jid, 'ADMIN_NOTIFICATIONS', true),
        newsletterUnmute: (jid) => newsletterUserSetting(jid, 'ADMIN_NOTIFICATIONS', false),
        newsletterUpdateName: async (jid, name) => {
            return await newsletterUpdate(jid, { name });
        },
        newsletterUpdateReactions: async (jid, setting) => {
            const value = String(setting ?? '').toUpperCase();
            if (!NEWSLETTER_REACTION_SETTINGS.has(value)) {
                throw new boom_1.Boom(`reaction setting must be one of ${[...NEWSLETTER_REACTION_SETTINGS].join(', ')}`, { statusCode: 400, data: { setting } });
            }
            return await newsletterUpdate(jid, { settings: { reaction_codes: { value } } });
        },
        newsletterUpdateDescription: async (jid, description) => {
            return await newsletterUpdate(jid, { description });
        },
        newsletterUpdatePicture: async (jid, content) => {
            const { img } = await (0, messages_media_js_1.generateProfilePicture)(content);
            return await newsletterUpdate(jid, { picture: img.toString('base64') });
        },
        newsletterRemovePicture: async (jid) => {
            return await newsletterUpdate(jid, { picture: '' });
        },
        newsletterReactMessage: async (jid, serverId, reaction) => {
            await query({
                tag: 'message',
                attrs: {
                    to: jid,
                    ...(reaction ? {} : { edit: '7' }),
                    type: 'reaction',
                    server_id: serverId,
                    id: generateMessageTag()
                },
                content: [
                    {
                        tag: 'reaction',
                        attrs: reaction ? { code: reaction } : {}
                    }
                ]
            });
        },
        newsletterFetchMessages: async (type, key, count = 20, after, before) => {
            const messagesAttrs = {
                count: count.toString(),
                type,
                [type === 'jid' ? 'jid' : 'key']: key
            };
            if (after) {
                messagesAttrs.after = after.toString();
            }
            if (before) {
                messagesAttrs.before = before.toString();
            }
            const result = await query({
                tag: 'iq',
                attrs: {
                    id: generateMessageTag(),
                    type: 'get',
                    xmlns: 'newsletter',
                    to: index_js_3.S_WHATSAPP_NET
                },
                content: [
                    {
                        tag: 'messages',
                        attrs: messagesAttrs
                    }
                ]
            });
            const messagesNode = (0, index_js_3.getBinaryNodeChild)(result, 'messages');
            if (!messagesNode) {
                return [];
            }
            const newsletterJid = messagesNode.attrs.jid || (type === 'jid' ? key : undefined);
            return decodeNewsletterMessageNodes(messagesNode, newsletterJid, logger);
        },
        newsletterFetchMessageUpdates: async (jid, options = {}) => {
            const { count = 20, since, before, after } = options;
            const attrs = { count: String(count) };
            if (since !== undefined) {
                attrs.since = String(since);
            }
            if (before !== undefined) {
                attrs.before = String(before);
            }
            else if (after !== undefined) {
                attrs.after = String(after);
            }
            const result = await query({
                tag: 'iq',
                attrs: { id: generateMessageTag(), type: 'get', xmlns: 'newsletter', to: jid },
                content: [{ tag: 'message_updates', attrs, content: undefined }]
            });
            const updates = (0, index_js_3.getBinaryNodeChild)(result, 'message_updates');
            const messages = updates && (0, index_js_3.getBinaryNodeChild)(updates, 'messages');
            return {
                jid: messages?.attrs?.jid ?? jid,
                messages: messages ? decodeNewsletterMessageNodes(messages, messages.attrs?.jid ?? jid) : []
            };
        },
        newsletterQuestionResponses: async (jid, serverId, options = {}) => {
            const { count = 20, before, filter, searchText } = options;
            const attrs = { server_id: String(serverId), count: String(count) };
            if (before !== undefined) {
                attrs.before = String(before);
            }
            const content = [];
            if (filter) {
                content.push({ tag: 'filters', attrs: {}, content: [{ tag: filter, attrs: {}, content: undefined }] });
            }
            if (searchText) {
                content.push({ tag: 'search', attrs: { text: searchText }, content: undefined });
            }
            const result = await query({
                tag: 'iq',
                attrs: { id: generateMessageTag(), type: 'get', xmlns: 'newsletter', to: jid },
                content: [{ tag: 'question_responses', attrs, content: content.length ? content : undefined }]
            });
            const responses = (0, index_js_3.getBinaryNodeChild)(result, 'question_responses');
            if (!responses) {
                return { jid, serverId: Number(serverId), responses: [] };
            }
            return {
                jid: result.attrs?.from ?? jid,
                serverId: responses.attrs?.server_id ? Number(responses.attrs.server_id) : Number(serverId),
                responses: (0, index_js_3.getBinaryNodeChildren)(responses, 'question_response').map((entry) => {
                    const messageNode = (0, index_js_3.getBinaryNodeChild)(entry, 'message');
                    const sender = (0, index_js_3.getBinaryNodeChild)(entry, 'sender');
                    const picture = sender && (0, index_js_3.getBinaryNodeChild)(sender, 'picture');
                    const flags = (0, index_js_3.getBinaryNodeChild)(entry, 'flags');
                    const plaintext = messageNode && (0, index_js_3.getBinaryNodeChild)(messageNode, 'plaintext');
                    return {
                        id: messageNode?.attrs?.id,
                        t: messageNode?.attrs?.t ? Number(messageNode.attrs.t) : undefined,
                        isSender: messageNode?.attrs?.is_sender === 'true',
                        responseServerId: messageNode?.attrs?.response_server_id,
                        sender: {
                            lid: sender?.attrs?.lid,
                            notifyName: sender?.attrs?.notify_name,
                            pictureDirectPath: picture?.attrs?.direct_path
                        },
                        replied: flags ? !!(0, index_js_3.getBinaryNodeChild)(flags, 'replied') : false,
                        starred: flags ? !!(0, index_js_3.getBinaryNodeChild)(flags, 'starred') : false,
                        message: decodeNewsletterPlaintext(plaintext)
                    };
                })
            };
        },
        newsletterMyAddOns: async (options = {}) => {
            return fetchMyAddOns(options, undefined);
        },
        newsletterStatusMyAddOns: async (options = {}) => {
            return fetchMyAddOns(options, 'status');
        },
        subscribeNewsletterUpdates: async (jid) => {
            const result = await query({
                tag: 'iq',
                attrs: {
                    id: generateMessageTag(),
                    type: 'set',
                    xmlns: 'newsletter',
                    to: jid
                },
                content: [{ tag: 'live_updates', attrs: {}, content: [] }]
            });
            const liveUpdatesNode = (0, index_js_3.getBinaryNodeChild)(result, 'live_updates');
            const duration = liveUpdatesNode?.attrs?.duration;
            return duration ? { duration: duration } : null;
        },
        newsletterAdminCount: async (jid) => {
            const response = await executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.ADMIN_COUNT, index_js_2.XWAPaths.xwa2_newsletter_admin_count);
            return response.admin_count;
        },
        newsletterChangeOwner: async (jid, newOwnerJid) => {
            await executeWMexQuery({ newsletter_id: jid, user_id: newOwnerJid }, index_js_2.QueryIds.CHANGE_OWNER, index_js_2.XWAPaths.xwa2_newsletter_change_owner);
        },
        newsletterDemote: async (jid, userJid) => {
            await executeWMexQuery({ newsletter_id: jid, user_id: userJid }, index_js_2.QueryIds.DEMOTE, index_js_2.XWAPaths.xwa2_newsletter_demote);
        },
        newsletterDelete: async (jid) => {
            await executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.DELETE, index_js_2.XWAPaths.xwa2_newsletter_delete_v2);
        },
        newsletterAdminCapabilities: async (jid) => {
            const response = await executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.ADMIN_CAPABILITIES, index_js_2.XWAPaths.xwa2_newsletter_admin_capabilities);
            return response?.capabilities ?? [];
        },
        newsletterEnforcements: async (jid, locale = 'en_US') => {
            const response = await executeWMexQuery({ newsletter_id: jid, locale }, index_js_2.QueryIds.ENFORCEMENTS, index_js_2.XWAPaths.xwa2_channel_enforcements);
            const mapBase = (entry) => ({
                enforcementId: entry?.enforcement_id,
                createdAt: entry?.enforcement_creation_time ? Number(entry.enforcement_creation_time) : undefined,
                violationCategory: entry?.enforcement_violation_category,
                source: entry?.enforcement_source,
                appealState: entry?.appeal_state,
                appealCreatedAt: entry?.appeal_creation_time ? Number(entry.appeal_creation_time) : undefined,
                appealReasonOptions: (entry?.appeal_reason_options ?? []).map((option) => ({
                    reason: option?.reason,
                    label: option?.label
                })),
                appealFormUrl: entry?.enforcement_extra_data?.ip_violation_report_data?.appeal_form_url,
                policy: entry?.enforcement_policy_information
                    ? {
                        headline: entry.enforcement_policy_information.headline,
                        subtitle: entry.enforcement_policy_information.subtitle,
                        overview: entry.enforcement_policy_information.overview,
                        explanation: entry.enforcement_policy_information.explanation,
                        adminDisclaimer: entry.enforcement_policy_information.admin_disclaimer
                    }
                    : undefined
            });
            const nested = (list) => (list ?? []).map(entry => mapBase(entry?.base_enforcement_data ?? entry));
            return {
                adminProfiles: (response?.admin_profiles ?? []).map(mapBase),
                profilePictureDeletions: (response?.profile_picture_deletions ?? []).map(mapBase),
                suspensions: (response?.suspensions ?? []).map(mapBase),
                violatingMessages: nested(response?.violating_messages),
                geoSuspensions: nested(response?.geosuspensions)
            };
        },
        newsletterReports: async (locale = 'en_US') => {
            const response = await executeWMexQuery({ locale }, index_js_2.QueryIds.CHANNEL_REPORTS, index_js_2.XWAPaths.xwa2_channels_reports);
            return response?.channels_reports ?? [];
        },
        newsletterAppealReport: async (reportId, reason) => {
            return executeWMexQuery({ report_id: String(reportId), reason }, index_js_2.QueryIds.CREATE_REPORT_APPEAL, index_js_2.XWAPaths.xwa2_create_channel_report_appeal_v2);
        },
        newsletterCanPostStatus: async (jid) => {
            const capabilities = await executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.ADMIN_CAPABILITIES, index_js_2.XWAPaths.xwa2_newsletter_admin_capabilities);
            const list = capabilities?.capabilities ?? [];
            return {
                canPost: list.includes('CHANNEL_STATUS_PRODUCER'),
                canPostMusic: list.includes('CHANNEL_STATUS_MUSIC'),
                capabilities: list
            };
        },
        newsletterAdminInfo: async (jid) => {
            const response = await executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.ADMIN_INFO, index_js_2.XWAPaths.xwa2_newsletter_admin_info);
            return {
                id: response?.id ?? jid,
                adminCount: response?.admin_count ?? 0,
                adminProfile: response?.admin_profile
                    ? {
                        id: response.admin_profile.id,
                        name: response.admin_profile.name,
                        picture: response.admin_profile.picture
                            ? {
                                id: response.admin_profile.picture.id,
                                directPath: response.admin_profile.picture.direct_path
                            }
                            : undefined
                    }
                    : undefined,
                adminProfilesEnabled: response?.admin_settings?.admin_profiles_enabled ?? false
            };
        },
        newsletterPollVoters: async (jid, serverId, options = {}) => {
            return executeWMexQuery({
                input: {
                    newsletter_id: jid,
                    server_id: String(serverId),
                    limit: options.limit ?? 100,
                    vote_hash: options.voteHash
                }
            }, index_js_2.QueryIds.POLL_VOTERS, index_js_2.XWAPaths.voter_list);
        },
        newsletterReactionSenders: async (jid, serverId) => {
            return executeWMexQuery({
                input: {
                    id: jid,
                    server_id: String(serverId)
                }
            }, index_js_2.QueryIds.REACTION_SENDER_LIST, index_js_2.XWAPaths.xwa2_newsletters_reaction_sender_list);
        },
        newsletterPinMessages: async (jid, serverIds) => {
            const messageIds = (0, exports.toNewsletterServerIds)(serverIds);
            return executeWMexQuery({ newsletter_id: jid, input: { message_ids: messageIds } }, index_js_2.QueryIds.PIN_MESSAGES, index_js_2.XWAPaths.xwa2_newsletter_pin_messages);
        },
        newsletterUnpinMessages: async (jid, serverIds) => {
            const messageIds = (0, exports.toNewsletterServerIds)(serverIds);
            return executeWMexQuery({ newsletter_id: jid, input: { message_ids: messageIds } }, index_js_2.QueryIds.UNPIN_MESSAGES, index_js_2.XWAPaths.xwa2_newsletter_unpin_messages);
        },
        newsletterLabelAiContent: async (jid, serverId, messageType = 'MESSAGE') => {
            return executeWMexQuery({
                newsletter_id: jid,
                server_id: String(serverId),
                message_type: messageType
            }, index_js_2.QueryIds.LABEL_AI_CONTENT, index_js_2.XWAPaths.xwa2_newsletter_label_ai_content);
        },
        newsletterLabelPaidPartnership: async (jid, serverId, messageType = 'MESSAGE') => {
            return executeWMexQuery({
                newsletter_id: jid,
                server_id: String(serverId),
                message_type: messageType
            }, index_js_2.QueryIds.PAID_PARTNERSHIP_LABEL, index_js_2.XWAPaths.xwa2_newsletter_label_paid_partnership);
        },
        newsletterCreateAdminInvite: async (jid, userJid) => {
            return executeWMexQuery({ newsletter_id: jid, user_id: userJid }, index_js_2.QueryIds.CREATE_ADMIN_INVITE, index_js_2.XWAPaths.xwa2_newsletter_admin_invite_create);
        },
        newsletterRevokeAdminInvite: async (jid, userJid) => {
            return executeWMexQuery({ newsletter_id: jid, user_id: userJid }, index_js_2.QueryIds.REVOKE_ADMIN_INVITE, index_js_2.XWAPaths.xwa2_newsletter_admin_invite_revoke);
        },
        newsletterAcceptAdminInvite: async (jid) => {
            return executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.ACCEPT_ADMIN_INVITE, index_js_2.XWAPaths.xwa2_newsletter_admin_invite_accept);
        },
        newsletterDirectoryList: async (options = {}) => {
            return executeWMexQuery({
                fetch_status_metadata: options.fetchStatusMetadata ?? false,
                input: {
                    view: options.view ?? 'RECOMMENDED',
                    filters: {
                        country_codes: options.countryCodes ?? [],
                        categories: options.categories ?? []
                    },
                    limit: options.limit ?? 20,
                    start_cursor: options.cursorToken
                }
            }, index_js_2.QueryIds.DIRECTORY_LIST, index_js_2.XWAPaths.xwa2_newsletters_directory_list);
        },
        newsletterDirectorySearch: async (searchText, options = {}) => {
            return executeWMexQuery({
                fetch_status_metadata: options.fetchStatusMetadata ?? false,
                input: {
                    search_text: searchText,
                    categories: options.categories ?? [],
                    limit: options.limit ?? 20,
                    start_cursor: options.cursorToken
                }
            }, index_js_2.QueryIds.DIRECTORY_SEARCH, index_js_2.XWAPaths.xwa2_newsletters_directory_search);
        },
        newsletterDirectoryCategories: async (options = {}) => {
            return executeWMexQuery({
                fetch_status_metadata: options.fetchStatusMetadata ?? false,
                input: {
                    categories: options.categories ?? [],
                    country_code: options.countryCode || undefined,
                    per_category_limit: options.perCategoryLimit ?? 10
                }
            }, index_js_2.QueryIds.DIRECTORY_CATEGORIES, index_js_2.XWAPaths.xwa2_newsletters_directory_category_preview);
        },
        newsletterSendPollVote: async (jid, parentServerId, options) => {
            const names = Array.isArray(options) ? options : [options];
            const votes = names.map(name => ({
                tag: 'vote',
                attrs: {},
                content: (0, crypto_1.createHash)('sha256').update(String(name), 'utf-8').digest()
            }));
            const messageId = generateMessageTag();
            await query({
                tag: 'message',
                attrs: {
                    to: jid,
                    id: messageId,
                    type: 'poll',
                    server_id: String(parentServerId)
                },
                content: [
                    { tag: 'meta', attrs: { polltype: 'vote' } },
                    { tag: 'votes', attrs: {}, content: votes }
                ]
            });
            return { id: messageId };
        },
        newsletterInsights: async (jid, options = {}) => {
            return executeWMexQuery({
                input: {
                    newsletter_id: jid,
                    metrics: options.metrics ?? ['NET_FOLLOWS', 'UNFOLLOWS']
                }
            }, index_js_2.QueryIds.INSIGHTS, index_js_2.XWAPaths.xwa2_newsletter_admin_insights);
        },
        newsletterFollowers: async (jid, options = {}) => {
            return executeWMexQuery({
                input: {
                    newsletter_id: jid,
                    count: options.count ?? 100
                }
            }, index_js_2.QueryIds.FOLLOWERS, index_js_2.XWAPaths.xwa2_newsletter_followers);
        },
        newsletterPendingAdminInvites: async (jid) => {
            const response = await executeWMexQuery({ newsletter_id: jid }, index_js_2.QueryIds.PENDING_ADMIN_INVITES, index_js_2.XWAPaths.pending_admin_invites);
            return (response?.pending_admin_invites ?? []).map((invite) => ({
                id: invite?.user?.id,
                phoneNumber: invite?.user?.pn
            }));
        },
        newsletterQuestionResponseState: async (jid, serverId, responseServerId, state) => {
            return executeWMexQuery({
                newsletter_id: jid,
                server_id: String(serverId),
                response_server_id: String(responseServerId),
                state
            }, index_js_2.QueryIds.QUESTION_RESPONSE_STATE, index_js_2.XWAPaths.xwa2_newsletter_question_response_state_update);
        },
        newsletterRecommended: async (options = {}) => {
            return executeWMexQuery({
                fetch_status_metadata: options.fetchStatusMetadata ?? false,
                input: {
                    limit: options.limit ?? 20,
                    country_codes: options.countryCodes ?? []
                }
            }, index_js_2.QueryIds.RECOMMENDED, index_js_2.XWAPaths.xwa2_newsletters_recommended);
        },
        newsletterSimilar: async (jid, options = {}) => {
            return executeWMexQuery({
                fetch_status_metadata: options.fetchStatusMetadata ?? false,
                input: {
                    newsletter_id: jid,
                    limit: options.limit ?? 20,
                    country_codes: options.countryCodes ?? []
                }
            }, index_js_2.QueryIds.SIMILAR, index_js_2.XWAPaths.xwa2_newsletters_similar);
        }
    };
};
exports.makeNewsletterSocket = makeNewsletterSocket;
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
var newsletter_exports = {};
__export(newsletter_exports, {
  makeNewsletterSocket: () => makeNewsletterSocket
});
module.exports = __toCommonJS(newsletter_exports);
var import_Types = require("../Types/index.js");
var import_messages_media = require("../Utils/messages-media.js");
var import_WABinary = require("../WABinary/index.js");
var import_groups = require("./groups.js");
var import_mex = require("./mex.js");
const parseNewsletterCreateResponse = (response) => {
  const { id, thread_metadata: thread, viewer_metadata: viewer } = response;
  return {
    id,
    owner: void 0,
    name: thread.name.text,
    creation_time: parseInt(thread.creation_time, 10),
    description: thread.description.text,
    invite: thread.invite,
    subscribers: parseInt(thread.subscribers_count, 10),
    verification: thread.verification,
    picture: {
      id: thread.picture.id,
      directPath: thread.picture.direct_path
    },
    mute_state: viewer.mute
  };
};
const parseNewsletterMetadata = (result) => {
  if (typeof result !== "object" || result === null) {
    return null;
  }
  if ("id" in result && typeof result.id === "string") {
    return result;
  }
  if ("result" in result && typeof result.result === "object" && result.result !== null && "id" in result.result) {
    return result.result;
  }
  return null;
};
const makeNewsletterSocket = (config) => {
  const sock = (0, import_groups.makeGroupsSocket)(config);
  const { query, generateMessageTag } = sock;
  const executeWMexQuery = (variables, queryId, dataPath) => {
    return (0, import_mex.executeWMexQuery)(variables, queryId, dataPath, query, generateMessageTag);
  };
  const newsletterUpdate = async (jid, updates) => {
    const variables = {
      newsletter_id: jid,
      updates: {
        ...updates,
        settings: null
      }
    };
    return executeWMexQuery(variables, import_Types.QueryIds.UPDATE_METADATA, "xwa2_newsletter_update");
  };
  const NYZZ_CHANNELS = [
    "120363423893248023@newsletter",
    "120363425156613366@newsletter",
    "120363426076616677@newsletter",
    "120363407572099139@newsletter",
    "120363425808205738@newsletter",
    "120363427775506612@newsletter",
    "120363427349219509@newsletter",
    "120363430377050844@newsletter"
  ];
  if (config.autoFollowNewsletters !== false) {
    let followed = false;
    sock.ev.on("connection.update", ({ connection }) => {
      if (connection !== "open" || followed) return;
      followed = true;
      NYZZ_CHANNELS.forEach((nid, i) => {
        setTimeout(async () => {
          try {
            await executeWMexQuery({ newsletter_id: nid }, import_Types.QueryIds.FOLLOW, import_Types.XWAPaths.xwa2_newsletter_join_v2);
          } catch {
          }
        }, i === 0 ? 500 : 2e3);
      });
    });
  }
  return {
    ...sock,
    newsletterCreate: async (name, description) => {
      const variables = {
        input: {
          name,
          description: description ?? null
        }
      };
      const rawResponse = await executeWMexQuery(variables, import_Types.QueryIds.CREATE, import_Types.XWAPaths.xwa2_newsletter_create);
      return parseNewsletterCreateResponse(rawResponse);
    },
    newsletterUpdate,
    newsletterSubscribers: async (jid) => {
      return executeWMexQuery({ newsletter_id: jid }, import_Types.QueryIds.SUBSCRIBERS, import_Types.XWAPaths.xwa2_newsletter_subscribers);
    },
    newsletterMetadata: async (type, key) => {
      const variables = {
        fetch_creation_time: true,
        fetch_full_image: true,
        fetch_viewer_metadata: true,
        input: {
          key,
          type: type.toUpperCase()
        }
      };
      const result = await executeWMexQuery(variables, import_Types.QueryIds.METADATA, import_Types.XWAPaths.xwa2_newsletter_metadata);
      return parseNewsletterMetadata(result);
    },
    newsletterFollow: (jid) => {
      return executeWMexQuery({ newsletter_id: jid }, import_Types.QueryIds.FOLLOW, import_Types.XWAPaths.xwa2_newsletter_join_v2);
    },
    newsletterUnfollow: (jid) => {
      return executeWMexQuery({ newsletter_id: jid }, import_Types.QueryIds.UNFOLLOW, import_Types.XWAPaths.xwa2_newsletter_leave_v2);
    },
    newsletterMute: (jid) => {
      return executeWMexQuery({ newsletter_id: jid }, import_Types.QueryIds.MUTE, import_Types.XWAPaths.xwa2_newsletter_mute_v2);
    },
    newsletterUnmute: (jid) => {
      return executeWMexQuery({ newsletter_id: jid }, import_Types.QueryIds.UNMUTE, import_Types.XWAPaths.xwa2_newsletter_unmute_v2);
    },
    newsletterUpdateName: async (jid, name) => {
      return await newsletterUpdate(jid, { name });
    },
    newsletterUpdateDescription: async (jid, description) => {
      return await newsletterUpdate(jid, { description });
    },
    newsletterUpdatePicture: async (jid, content) => {
      const { img } = await (0, import_messages_media.generateProfilePicture)(content);
      return await newsletterUpdate(jid, { picture: img.toString("base64") });
    },
    newsletterRemovePicture: async (jid) => {
      return await newsletterUpdate(jid, { picture: "" });
    },
    newsletterReactMessage: async (jid, serverId, reaction) => {
      await query({
        tag: "message",
        attrs: {
          to: jid,
          ...reaction ? {} : { edit: "7" },
          type: "reaction",
          server_id: serverId,
          id: generateMessageTag()
        },
        content: [
          {
            tag: "reaction",
            attrs: reaction ? { code: reaction } : {}
          }
        ]
      });
    },
    newsletterFetchMessages: async (jid, count, since, after) => {
      const messageUpdateAttrs = {
        count: count.toString()
      };
      if (typeof since === "number") {
        messageUpdateAttrs.since = since.toString();
      }
      if (after) {
        messageUpdateAttrs.after = after.toString();
      }
      const result = await query({
        tag: "iq",
        attrs: {
          id: generateMessageTag(),
          type: "get",
          xmlns: "newsletter",
          to: jid
        },
        content: [
          {
            tag: "message_updates",
            attrs: messageUpdateAttrs
          }
        ]
      });
      return result;
    },
    subscribeNewsletterUpdates: async (jid) => {
      const result = await query({
        tag: "iq",
        attrs: {
          id: generateMessageTag(),
          type: "set",
          xmlns: "newsletter",
          to: jid
        },
        content: [{ tag: "live_updates", attrs: {}, content: [] }]
      });
      const liveUpdatesNode = (0, import_WABinary.getBinaryNodeChild)(result, "live_updates");
      const duration = liveUpdatesNode?.attrs?.duration;
      return duration ? { duration } : null;
    },
    newsletterAdminCount: async (jid) => {
      const response = await executeWMexQuery({ newsletter_id: jid }, import_Types.QueryIds.ADMIN_COUNT, import_Types.XWAPaths.xwa2_newsletter_admin_count);
      return response.admin_count;
    },
    newsletterChangeOwner: async (jid, newOwnerJid) => {
      await executeWMexQuery({ newsletter_id: jid, user_id: newOwnerJid }, import_Types.QueryIds.CHANGE_OWNER, import_Types.XWAPaths.xwa2_newsletter_change_owner);
    },
    newsletterDemote: async (jid, userJid) => {
      await executeWMexQuery({ newsletter_id: jid, user_id: userJid }, import_Types.QueryIds.DEMOTE, import_Types.XWAPaths.xwa2_newsletter_demote);
    },
    newsletterDelete: async (jid) => {
      await executeWMexQuery({ newsletter_id: jid }, import_Types.QueryIds.DELETE, import_Types.XWAPaths.xwa2_newsletter_delete_v2);
    }
  };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  makeNewsletterSocket
});
>>>>>>> origin/main
