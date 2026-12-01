"use strict";
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
Object.defineProperty(exports, "__esModule", { value: true });
exports.readPaymentReminder = exports.readSplitPayment = exports.buildPaymentReminder = exports.buildSplitPaymentUpdate = exports.buildSplitPayment = exports.readMoney = exports.money = exports.MONEY_OFFSET = exports.ReminderStatus = exports.ReminderFrequency = exports.SplitPaymentStatus = void 0;
exports.SplitPaymentStatus = Object.freeze({ PENDING: 0, PAID: 1 });
exports.ReminderFrequency = Object.freeze({
    REMINDER_FREQUENCY_UNKNOWN: 0,
    WEEKLY: 1,
    BI_WEEKLY: 2,
    MONTHLY: 3,
    QUARTERLY: 4
});
exports.ReminderStatus = Object.freeze({
    REMINDER_STATUS_UNKNOWN: 0,
    ACTIVE: 1,
    CANCELLED_BY_CREATOR: 2,
    STOPPED_BY_RECEIVER: 3,
    EXPIRED: 4,
    PAID: 5
});
exports.MONEY_OFFSET = 1000;
const drop = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined || object[key] === null) {
            delete object[key];
        }
    }
    return object;
};
/**
 * Money travels as an integer scaled by offset, so 50000 rupiah at the usual
 * offset of 1000 goes on the wire as 50000000. Passing the scaled value by
 * mistake overcharges by three orders of magnitude, so the amount here is
 * always the human one.
 */
const money = (amount, currencyCode, offset = exports.MONEY_OFFSET) => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 0) {
        throw new TypeError('money needs a non-negative amount');
    }
    if (typeof currencyCode !== 'string' || currencyCode.length !== 3) {
        throw new TypeError('money needs a three letter currency code, like IDR or USD');
    }
    if (!Number.isInteger(offset) || offset <= 0) {
        throw new TypeError('money offset must be a positive integer');
    }
    return { value: Math.round(value * offset), offset, currencyCode: currencyCode.toUpperCase() };
};
exports.money = money;
const readMoney = (value) => {
    if (!value?.offset) {
        return undefined;
    }
    return {
        amount: Number(value.value) / Number(value.offset),
        currencyCode: value.currencyCode
    };
};
exports.readMoney = readMoney;
const buildSplitPayment = ({ splitId, total, currency, description, requesterJid, participants = [], createdAt } = {}) => {
    if (!splitId) {
        throw new TypeError('buildSplitPayment needs a splitId, the update message is keyed on it');
    }
    if (!participants.length) {
        throw new TypeError('buildSplitPayment needs at least one participant');
    }
    return drop({
        splitId: String(splitId),
        totalAmount: total === undefined ? undefined : (0, exports.money)(total, currency),
        description,
        requesterJid,
        participants: participants.map((participant, index) => {
            if (!participant?.jid) {
                throw new TypeError(`participant ${index} needs a jid`);
            }
            return drop({
                jid: participant.jid,
                amount: participant.amount === undefined ? undefined : (0, exports.money)(participant.amount, participant.currency ?? currency),
                status: participant.status ?? exports.SplitPaymentStatus.PENDING
            });
        }),
        createdAtMs: createdAt === undefined ? Date.now() : Number(createdAt)
    });
};
exports.buildSplitPayment = buildSplitPayment;
const buildSplitPaymentUpdate = ({ splitId, participantJid } = {}) => {
    if (!splitId || !participantJid) {
        throw new TypeError('buildSplitPaymentUpdate needs both splitId and participantJid');
    }
    return { splitId: String(splitId), participantJid };
};
exports.buildSplitPaymentUpdate = buildSplitPaymentUpdate;
const buildPaymentReminder = ({ reminderId, instanceId, description, frequency = exports.ReminderFrequency.MONTHLY, status = exports.ReminderStatus.ACTIVE, amount, currency, payeeVpa, payeeJid, payerJid } = {}) => {
    if (!reminderId) {
        throw new TypeError('buildPaymentReminder needs a reminderId');
    }
    return drop({
        reminderId: String(reminderId),
        instanceId: instanceId === undefined ? undefined : String(instanceId),
        description,
        frequency,
        status,
        amount: amount === undefined ? undefined : (0, exports.money)(amount, currency),
        payeeVpa,
        payeeJid,
        payerJid
    });
};
exports.buildPaymentReminder = buildPaymentReminder;
const readSplitPayment = (msg) => {
    const message = msg?.message ?? msg;
    const split = message?.splitPaymentMessage;
    if (!split) {
        return null;
    }
    return drop({
        splitId: split.splitId,
        total: (0, exports.readMoney)(split.totalAmount),
        description: split.description,
        requesterJid: split.requesterJid,
        createdAtMs: split.createdAtMs === undefined ? undefined : Number(split.createdAtMs),
        participants: (split.participants ?? []).map(participant => drop({
            jid: participant.jid,
            amount: (0, exports.readMoney)(participant.amount),
            status: participant.status
        }))
    });
};
exports.readSplitPayment = readSplitPayment;
const readPaymentReminder = (msg) => {
    const message = msg?.message ?? msg;
    const reminder = message?.paymentReminderMessage;
    if (!reminder) {
        return null;
    }
    return drop({
        reminderId: reminder.reminderId,
        instanceId: reminder.instanceId,
        description: reminder.description,
        frequency: reminder.frequency,
        status: reminder.status,
        amount: (0, exports.readMoney)(reminder.amount),
        payeeVpa: reminder.payeeVpa,
        payeeJid: reminder.payeeJid,
        payerJid: reminder.payerJid
    });
};
exports.readPaymentReminder = readPaymentReminder;
