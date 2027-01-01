import type { SlidingSync } from "matrix-js-sdk/lib/sliding-sync";
import { SlidingSyncState } from "matrix-js-sdk/lib/sliding-sync";
import { logSync } from "$lib/matrix/syncLog";

/**
 * Keep a SlidingSync loop running after it crashes.
 *
 * SlidingSync.start() runs every RoomData and Lifecycle listener synchronously
 * inside its loop, outside its own try/catch, so one listener that throws
 * (ours, the SDK's, or anything downstream of a ClientEvent.Sync emit) rejects
 * start(), and the SDK only logs that: sync stops for good and the app sits on
 * "Reconnecting" until it is restarted, which resend() and the stuck-sync
 * watchdog can't fix. This wraps start() so a crashed loop restarts on a fresh
 * connection (resetup re-sends the lists and room subscriptions; the new loop
 * starts with no pos), backing off in case the same response keeps crashing it.
 */
export function keepSlidingSyncAlive(
    sliding: SlidingSync,
    onCrash: (err: unknown, retryInMs: number) => void,
    { initialBackoffMs = 1000, maxBackoffMs = 30_000 } = {},
): void {
    // Both members are private in the SDK's typings but plain JS at runtime.
    const internals = sliding as unknown as {
        terminated?: boolean;
        resetup(): void;
    };
    const isTerminated = () => !!internals.terminated;
    const startLoop = sliding.start.bind(sliding);
    sliding.start = async () => {
        let backoffMs = initialBackoffMs;
        for (;;) {
            try {
                await startLoop();
                return; // stop() was called
            } catch (err) {
                if (isTerminated()) return;
                onCrash(err, backoffMs);
                await new Promise((r) => setTimeout(r, backoffMs));
                backoffMs = Math.min(backoffMs * 2, maxBackoffMs);
                if (isTerminated()) return;
                internals.resetup();
            }
        }
    };
}

interface MonitorOptions {
    intervalMs?: number;
    stuckThresholdMs?: number;
    onStuck?: (waitedMs: number) => void;
}

/**
 * Monitor for a stuck sliding sync during initial sync (before PREPARED).
 *
 * The SDK's SlidingSync.start() emits RECONNECTING on HTTP errors but silently
 * retries network errors (no httpStatus) every 5s WITHOUT emitting a lifecycle
 * event. Quark's watchdog doesn't run until initialSyncComplete (first PREPARED),
 * so the UI can sit on "Reconnecting..." forever.
 *
 * This starts a monitor that checks the sync state periodically. If the state
 * is RECONNECTING or CATCHUP for longer than `stuckThresholdMs` without
 * changing, it forces a resend() to start a fresh connection attempt.
 *
 * Returns a cleanup function to stop the monitor.
 */
export function monitorSlidingSyncStuck(
    sliding: SlidingSync,
    getSyncState: () => string | null | undefined,
    options: MonitorOptions = {},
): () => void {
    const {
        intervalMs = 10_000,
        stuckThresholdMs = 60_000,
        onStuck = () => {},
    } = options;

    let lastState: string | null | undefined = null;
    let stateSince = Date.now();
    let timer: ReturnType<typeof setInterval> | null = null;

    const check = () => {
        const state = getSyncState();
        if (state === "RECONNECTING" || state === "CATCHUP") {
            if (state !== lastState) {
                lastState = state;
                stateSince = Date.now();
            } else if (Date.now() - stateSince > stuckThresholdMs) {
                logSync(
                    `sync stuck at ${state} for ${Math.round(
                        (Date.now() - stateSince) / 1000,
                    )}s, forcing resend`,
                );
                onStuck(Date.now() - stateSince);
                sliding.resend();
                stateSince = Date.now();
            }
        } else {
            lastState = state;
            stateSince = Date.now();
        }
    };

    timer = setInterval(check, intervalMs);
    return () => {
        if (timer) clearInterval(timer);
    };
}
