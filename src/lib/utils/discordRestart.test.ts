import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
    restartDiscord,
    runningInstalls,
} = require("../../../electron/discordRestart.cjs");

describe("restartDiscord", () => {
    const base = () => {
        const calls: string[] = [];
        return {
            calls,
            opts: {
                adapter: {
                    find: async () => [{ name: "Discord" }],
                    stop: async (d: { name: string }) =>
                        void calls.push(`stop ${d.name}`),
                    alive: async () => false,
                    start: (d: { name: string }) =>
                        void calls.push(`start ${d.name}`),
                },
                rebind: async () => void calls.push("rebind"),
            },
        };
    };

    it("closes Discord, rebinds, then starts it again, in that order", async () => {
        const { calls, opts } = base();
        expect(await restartDiscord(opts)).toEqual({ ok: true });
        expect(calls).toEqual(["stop Discord", "rebind", "start Discord"]);
    });

    it("starts Discord again even if rebinding fails", async () => {
        const { calls, opts } = base();
        opts.rebind = async () => {
            throw new Error("nope");
        };
        expect(await restartDiscord(opts)).toEqual({
            ok: false,
            error: "nope",
        });
        expect(calls).toEqual(["stop Discord", "start Discord"]);
    });

    it("does nothing with no Discord running", async () => {
        const { calls, opts } = base();
        opts.adapter.find = async () => [];
        expect((await restartDiscord(opts)).ok).toBe(false);
        expect(calls).toEqual([]);
    });
});

describe("Windows installs", () => {
    it("only offers variants that run and have an Update.exe", async () => {
        const list = await runningInstalls({
            env: { LOCALAPPDATA: "C:/L" },
            exists: (p: string) => p.includes("DiscordPTB"),
            tasklist: async () =>
                ['"Discord.exe","1"', '"DiscordPTB.exe","2"'].join("\n"),
        });
        expect(list.map((i: { name: string }) => i.name)).toEqual([
            "DiscordPTB",
        ]);
    });
});
