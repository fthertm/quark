import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const state = vi.hoisted(() => ({
    server: [] as unknown[],
    cached: [] as unknown[],
    fetched: 0,
    failFetch: false,
    writes: [] as unknown[][],
}));

vi.mock("$lib/matrix/client", () => ({
    fetchRecentEmojiFromServer: async () => {
        state.fetched++;
        if (state.failFetch) throw new Error("offline");
        return state.server;
    },
    loadRecentEmoji: () => state.cached,
    persistRecentEmoji: async (items: unknown[]) => {
        state.writes.push(items);
    },
    onAccountData: () => () => {},
    onSyncPrepared: () => () => {},
}));
vi.mock("$lib/matrix/runtime", () => ({
    captureClient: () => ({}),
    ownedClient: () => ({}),
}));
vi.mock("$lib/utils/sessionCleanup", () => ({
    onSessionTeardown: () => () => {},
}));

import { recordRecentEmoji, recentEmojiState } from "./recentEmoji.svelte";

const u = (emoji: string) => ({ kind: "unicode" as const, emoji });

describe("recentEmoji store", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        state.server = [u("🔥")];
        state.cached = [u("👍")];
        state.fetched = 0;
        state.failFetch = false;
        state.writes = [];
        recentEmojiState.items = [u("👍")];
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("merges a recorded emoji onto the fresh homeserver list", async () => {
        recordRecentEmoji(u("🎉"));
        await vi.advanceTimersByTimeAsync(2000);
        await Promise.resolve();

        expect(state.fetched).toBe(1);
        expect(state.writes).toEqual([[u("🎉"), u("🔥")]]);
        expect(recentEmojiState.items).toEqual([u("🎉"), u("🔥")]);
    });

    it("falls back to the cached list when the fresh read fails", async () => {
        state.failFetch = true;
        recordRecentEmoji(u("🎉"));
        await vi.advanceTimersByTimeAsync(2000);
        await Promise.resolve();

        expect(state.writes).toEqual([[u("🎉"), u("👍")]]);
        expect(recentEmojiState.items).toEqual([u("🎉"), u("👍")]);
    });
});
