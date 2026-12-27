import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("$lib/stores/accounts.svelte", () => ({ ensurePushTag: vi.fn() }));

import { teardownWebPush } from "./webPush";

describe("teardownWebPush", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        delete (navigator as { serviceWorker?: unknown }).serviceWorker;
    });

    it.each([
        [false, 1],
        [true, 0],
    ])(
        "with keepSubscription %s unsubscribes %i time(s)",
        async (keepSubscription, times) => {
            const unsubscribe = vi.fn(async () => true);
            const subscription = {
                endpoint: "https://fcm.googleapis.com/fcm/send/sub",
                toJSON: () => ({ keys: { p256dh: "p256dh-key" } }),
                unsubscribe,
            };
            const pushManager = { getSubscription: async () => subscription };
            vi.stubGlobal("PushManager", class {});
            vi.stubGlobal("Notification", class {});
            Object.defineProperty(navigator, "serviceWorker", {
                configurable: true,
                value: { ready: Promise.resolve({ pushManager }) },
            });
            const setPusher = vi.fn(async () => ({}));

            await teardownWebPush({ setPusher } as never, {
                keepSubscription,
            });

            expect(setPusher).toHaveBeenCalledWith(
                expect.objectContaining({ kind: null, pushkey: "p256dh-key" }),
            );
            expect(unsubscribe).toHaveBeenCalledTimes(times);
        },
    );
});
