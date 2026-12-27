import {
    fetchRecentEmojiFromServer,
    loadRecentEmoji,
    persistRecentEmoji,
    onAccountData,
    onSyncPrepared,
} from "$lib/matrix/client";
import { captureClient, ownedClient } from "$lib/matrix/runtime";
import { onSessionTeardown } from "$lib/utils/sessionCleanup";
import {
    parseRecentEmoji,
    pushRecentEmoji,
    type RecentEmoji,
} from "$lib/utils/recentEmoji";

export type { RecentEmoji };

/** Quiet time before the list is written, so a burst of reactions is one
 *  account-data write rather than one per emoji. */
const WRITE_DELAY_MS = 2000;

class RecentEmojiState {
    items = $state.raw<RecentEmoji[]>([]);
}

export const recentEmojiState = new RecentEmojiState();

let writeTimer: ReturnType<typeof setTimeout> | null = null;
/** Items recorded locally since the last flush started. */
let pending: RecentEmoji[] = [];
let flushing = false;
let flushAgain = false;

function clearWriteTimer(): void {
    if (writeTimer !== null) {
        clearTimeout(writeTimer);
        writeTimer = null;
    }
}

function scheduleFlush(): void {
    clearWriteTimer();
    writeTimer = setTimeout(() => {
        writeTimer = null;
        void flushRecentEmoji();
    }, WRITE_DELAY_MS);
}

/** Note that an emoji was just used: it moves to the front of the list. */
export function recordRecentEmoji(item: RecentEmoji): void {
    recentEmojiState.items = pushRecentEmoji(recentEmojiState.items, item);
    pending.push(item);
    scheduleFlush();
}

/** Write the pending items now, if there are any. Reads the homeserver's
 *  current list first and applies the local items onto it, so a concurrent
 *  change from another device is kept. */
async function flushRecentEmoji(): Promise<void> {
    clearWriteTimer();
    if (pending.length === 0) return;
    if (flushing) {
        flushAgain = true;
        return;
    }
    flushing = true;
    try {
        do {
            flushAgain = false;
            if (pending.length === 0) break;
            const batch = pending.splice(0);
            let owner;
            try {
                owner = captureClient();
            } catch {
                pending = [...batch, ...pending];
                return;
            }
            let base: RecentEmoji[];
            try {
                base = parseRecentEmoji(await fetchRecentEmojiFromServer());
            } catch {
                // Can't ask (offline, server down): fall back to the cached
                // copy, no worse than the unconditional overwrite this replaced.
                base = parseRecentEmoji(loadRecentEmoji());
            }
            if (!ownedClient(owner)) return;
            let next = base;
            for (const item of batch) next = pushRecentEmoji(next, item);
            try {
                await persistRecentEmoji(next);
            } catch (err) {
                // Not worth a toast: the list still works on this device, and
                // the next use writes it again.
                console.error("Failed to sync recently used emoji", err);
                pending = [...batch, ...pending];
                return;
            }
            if (!ownedClient(owner)) return;
            let shown = next;
            for (const item of pending) shown = pushRecentEmoji(shown, item);
            recentEmojiState.items = shown;
        } while (flushAgain || pending.length > 0);
    } finally {
        flushing = false;
    }
}

function loadFromAccount(): RecentEmoji[] {
    return parseRecentEmoji(loadRecentEmoji());
}

function canLoadFromAccount(): boolean {
    return (
        writeTimer === null && pending.length === 0 && !flushing && !flushAgain
    );
}

onSessionTeardown(() => {
    clearWriteTimer();
    pending = [];
    flushAgain = false;
    recentEmojiState.items = [];
});

// Call once on app mount. Returns a cleanup function.
export function initRecentEmoji(): () => void {
    // Load now in case sync already completed, and again on PREPARED in case
    // this ran before the first sync finished. Neither may clobber a write
    // that is still waiting to go out.
    if (canLoadFromAccount()) recentEmojiState.items = loadFromAccount();

    const unsubSync = onSyncPrepared(() => {
        if (canLoadFromAccount()) recentEmojiState.items = loadFromAccount();
    });
    const unsubAccount = onAccountData((type) => {
        if (type !== "com.fatihertem.quark.recent_emoji") return;
        // A newer local list is about to be written; ignore the echo of the
        // older one. The write that follows will be the one that sticks.
        if (canLoadFromAccount()) recentEmojiState.items = loadFromAccount();
    });
    // Do not lose a pending write when the page goes away inside the delay.
    const onPageHide = () => {
        if (pending.length > 0) void flushRecentEmoji();
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
        unsubSync();
        unsubAccount();
        window.removeEventListener("pagehide", onPageHide);
        if (pending.length > 0) void flushRecentEmoji();
    };
}
