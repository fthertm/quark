import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RuntimeConfig } from "$lib/runtimeConfig";
import { scopedKey } from "$lib/utils/scopedStorage";

// The settings store reads its defaults when it is imported, so each case
// loads it afresh. `userId` boots the store as that account so account-scoped
// storage is observable (a null user id reads nothing — see scopedStorage).
async function loadStore(
    appearance: RuntimeConfig["appearance"],
    userId: string | null = null,
) {
    vi.resetModules();
    if (userId) {
        const { auth: a } = await import("$lib/stores/auth.svelte");
        a.userId = userId;
    }
    const { setRuntimeConfig } = await import("$lib/runtimeConfig");
    setRuntimeConfig({ appearance });
    return import("./settings.svelte");
}

beforeEach(() => localStorage.clear());

const SCOPED_USER = "@alice:example.org";

// Importing the store is slow while the whole suite runs in parallel.
describe("deployment appearance defaults", { timeout: 30_000 }, () => {
    it("apply while nothing is stored", async () => {
        const { settingsState, activeBase } = await loadStore({
            theme: "light",
            bubbleAllMessages: true,
            highlightMentions: false,
            roomListStyle: "classic",
            interfaceScale: 112,
            timeClock: "24h",
            customDatePattern: "not a pattern: n",
        });
        expect(activeBase()).toBe("light");
        expect(settingsState.bubbleAllMessages).toBe(true);
        expect(settingsState.highlightMentions).toBe(false);
        expect(settingsState.roomListStyle).toBe("classic");
        expect(settingsState.interfaceScale).toBe(110);
        expect(settingsState.timeClock).toBe("24h");
        expect(settingsState.customDatePattern).toBe("yyyy-MM-dd");
    });

    it("lose to what the user chose", async () => {
        // bubbleAllMessages is device-global (readBool), roomListStyle and
        // activePreset are account-scoped (readAccountString → scoped).
        localStorage.setItem("settings:bubbleAllMessages", "false");
        localStorage.setItem(
            scopedKey("settings:roomListStyle", SCOPED_USER),
            "channels",
        );
        localStorage.setItem(
            scopedKey("settings:activePreset", SCOPED_USER),
            "Default Dark",
        );
        const { settingsState, activeBase } = await loadStore(
            {
                theme: "light",
                bubbleAllMessages: true,
                roomListStyle: "classic",
            },
            SCOPED_USER,
        );
        expect(settingsState.bubbleAllMessages).toBe(false);
        expect(settingsState.roomListStyle).toBe("channels");
        expect(activeBase()).toBe("dark");
    });

    it("are not synced as the user's choices", async () => {
        const store = await loadStore({
            theme: "light",
            bubbleAllMessages: true,
            timeClock: "24h",
        });
        let snap = store.customizationSnapshot();
        expect(snap.theme).toBeUndefined();
        expect(snap.bubbleAllMessages).toBeUndefined();
        expect(snap.timeClock).toBeUndefined();
        expect(snap.highlightMentions).toBe(true);

        store.setBubbleAllMessages(true);
        snap = store.customizationSnapshot();
        expect(snap.bubbleAllMessages).toBe(true);
        expect(snap.timeClock).toBeUndefined();
    });
});
