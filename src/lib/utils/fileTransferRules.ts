/**
 * Who a file offer's sender answers. A request starts a transfer of the whole
 * file and hands over a key, so it needs more behind it than a known file id.
 */

export type RefusalReason =
    | "unknown-offer"
    | "expired"
    | "blocked"
    | "not-joined"
    | "device-not-allowed"
    | "busy"
    | "rate-limited";

/** Minimum gap between accepted requests from one device for an offer. */
export const REQUEST_COOLDOWN_MS = 10_000;
/** Accepted requests one device may make for an offer. */
export const MAX_REQUEST_ATTEMPTS_PER_DEVICE = 3;
/** Accepted requests an offer may serve in total. */
export const MAX_REQUEST_ATTEMPTS_PER_OFFER = 9;

/** Per-device cooldown and attempt caps for a request that passed the static
 *  checks. Only accepted attempts are counted. */
export function requestThrottleRefusal(request: {
    lastAttemptAt: number | null;
    deviceAttempts: number;
    offerAttempts: number;
    now: number;
    cooldownMs?: number;
    maxDeviceAttempts?: number;
    maxOfferAttempts?: number;
}): RefusalReason | null {
    const cooldownMs = request.cooldownMs ?? REQUEST_COOLDOWN_MS;
    const maxDeviceAttempts =
        request.maxDeviceAttempts ?? MAX_REQUEST_ATTEMPTS_PER_DEVICE;
    const maxOfferAttempts =
        request.maxOfferAttempts ?? MAX_REQUEST_ATTEMPTS_PER_OFFER;
    if (
        request.lastAttemptAt !== null &&
        request.now - request.lastAttemptAt < cooldownMs
    )
        return "rate-limited";
    if (request.deviceAttempts >= maxDeviceAttempts) return "rate-limited";
    if (request.offerAttempts >= maxOfferAttempts) return "rate-limited";
    return null;
}

export function requestRefusal(request: {
    known: boolean;
    expired: boolean;
    requesterBlocked: boolean;
    requesterJoined: boolean;
    deviceAllowed: boolean;
    receivers: number;
    maxReceivers: number;
}): RefusalReason | null {
    if (!request.known) return "unknown-offer";
    if (request.expired) return "expired";
    if (request.requesterBlocked) return "blocked";
    if (!request.requesterJoined) return "not-joined";
    if (!request.deviceAllowed) return "device-not-allowed";
    if (request.receivers >= request.maxReceivers) return "busy";
    return null;
}
