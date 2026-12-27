import { describe, expect, it } from "vitest";
import {
    MAX_REQUEST_ATTEMPTS_PER_DEVICE,
    MAX_REQUEST_ATTEMPTS_PER_OFFER,
    REQUEST_COOLDOWN_MS,
    requestRefusal,
    requestThrottleRefusal,
} from "./fileTransferRules";

const good = {
    known: true,
    expired: false,
    requesterBlocked: false,
    requesterJoined: true,
    deviceAllowed: true,
    receivers: 0,
    maxReceivers: 3,
};

describe("requestRefusal", () => {
    it("lets a joined member's allowed device in", () => {
        expect(requestRefusal(good)).toBeNull();
    });

    it.each([
        ["unknown-offer", { known: false }],
        ["expired", { expired: true }],
        ["blocked", { requesterBlocked: true }],
        ["not-joined", { requesterJoined: false }],
        ["device-not-allowed", { deviceAllowed: false }],
        ["busy", { receivers: 3 }],
    ])("refuses as %s", (reason, change) => {
        expect(requestRefusal({ ...good, ...change })).toBe(reason);
    });

    it("hides a blocked user's request behind nothing else", () => {
        expect(
            requestRefusal({
                ...good,
                requesterBlocked: true,
                requesterJoined: false,
            }),
        ).toBe("blocked");
    });
});

describe("requestThrottleRefusal", () => {
    const now = 1_700_000_000_000;
    const good = {
        lastAttemptAt: null,
        deviceAttempts: 0,
        offerAttempts: 0,
        now,
    };

    it("allows the first request", () => {
        expect(requestThrottleRefusal(good)).toBeNull();
    });

    it("refuses a repeat inside the per-device cooldown", () => {
        expect(
            requestThrottleRefusal({
                ...good,
                lastAttemptAt: now - REQUEST_COOLDOWN_MS + 1,
                deviceAttempts: 1,
            }),
        ).toBe("rate-limited");
    });

    it("allows a repeat once the cooldown has passed", () => {
        expect(
            requestThrottleRefusal({
                ...good,
                lastAttemptAt: now - REQUEST_COOLDOWN_MS,
                deviceAttempts: 1,
            }),
        ).toBeNull();
    });

    it("refuses once the device attempt cap is reached", () => {
        expect(
            requestThrottleRefusal({
                ...good,
                lastAttemptAt: null,
                deviceAttempts: MAX_REQUEST_ATTEMPTS_PER_DEVICE,
            }),
        ).toBe("rate-limited");
    });

    it("refuses once the offer attempt cap is reached", () => {
        expect(
            requestThrottleRefusal({
                ...good,
                offerAttempts: MAX_REQUEST_ATTEMPTS_PER_OFFER,
            }),
        ).toBe("rate-limited");
    });
});
