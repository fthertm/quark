// Storage for a pending legacy SSO attempt, kept separate from sso.ts so
// sign-out and account teardown can clear it without importing client.ts.

const PENDING_KEY = "quark_sso_pending";
/** An attempt older than this is abandoned (the token itself expires fast). */
const PENDING_TTL_MS = 30 * 60 * 1000;

export interface PendingSso {
    state: string;
    /** Resolved homeserver base URL the flow started on. */
    baseUrl: string;
    slidingSync: boolean;
    addMode: boolean;
    createdAt: number;
    /** The account that started the attempt, when one is signed in. */
    userId?: string;
}

/** The pending key for `userId`, or the origin-wide bare key when none. */
function pendingKey(userId?: string | null): string {
    return userId ? `${PENDING_KEY}:${userId}` : PENDING_KEY;
}

export function savePendingSso(p: PendingSso): void {
    try {
        localStorage.setItem(pendingKey(p.userId), JSON.stringify(p));
    } catch {
        // Storage blocked: the callback will be rejected as unknown.
    }
}

/** Drop any pending SSO attempt: the bare key plus the scoped key for `userId`.
 *  Call on account switch, session expiry, and logout. */
export function clearPendingSso(userId?: string | null): void {
    try {
        localStorage.removeItem(PENDING_KEY);
        if (userId) localStorage.removeItem(`${PENDING_KEY}:${userId}`);
    } catch {
        // ignore storage errors
    }
}

/** The pending attempt, if any and not expired for `userId`. Does not consume it. */
export function readPendingSso(userId?: string | null): PendingSso | null {
    try {
        const raw = localStorage.getItem(pendingKey(userId));
        if (!raw) return null;
        const p = JSON.parse(raw) as Partial<PendingSso> | null;
        if (
            typeof p?.state !== "string" ||
            typeof p.baseUrl !== "string" ||
            typeof p.createdAt !== "number" ||
            Date.now() - p.createdAt > PENDING_TTL_MS ||
            (p.userId !== undefined && (!userId || p.userId !== userId))
        ) {
            clearPendingSso(userId);
            return null;
        }
        return p as PendingSso;
    } catch {
        return null;
    }
}
