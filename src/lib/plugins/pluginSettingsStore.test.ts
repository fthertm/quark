import { describe, it, expect, beforeEach } from "vitest";
import {
    settingsStorageKey,
    readPluginSettings,
    writePluginSettings,
} from "./pluginSettingsStore";
import type { SettingsSchema } from "./settingsSchema";

const schema: SettingsSchema = [
    { key: "greeting", type: "text", label: "Greeting", default: "hi" },
    {
        key: "count",
        type: "number",
        label: "Count",
        default: 2,
        min: 0,
        max: 5,
    },
];

const ALICE = "@alice:example.org";
const BOB = "@bob:example.org";

beforeEach(() => localStorage.clear());

describe("settingsStorageKey", () => {
    it("is the stable per-plugin, per-account key", () => {
        expect(settingsStorageKey("quark.slash-fun", ALICE)).toBe(
            `quark.plugin.quark.slash-fun.settings:${ALICE}`,
        );
    });
});

describe("readPluginSettings", () => {
    it("returns coerced defaults when nothing is stored", () => {
        expect(readPluginSettings("p", schema, ALICE)).toEqual({
            greeting: "hi",
            count: 2,
        });
    });
    it("returns coerced defaults when the stored value is corrupt", () => {
        localStorage.setItem(settingsStorageKey("p", ALICE), "not json{");
        expect(readPluginSettings("p", schema, ALICE)).toEqual({
            greeting: "hi",
            count: 2,
        });
    });
    it("reads and coerces stored values (clamps out-of-range number)", () => {
        localStorage.setItem(
            settingsStorageKey("p", ALICE),
            JSON.stringify({ greeting: "yo", count: 99 }),
        );
        expect(readPluginSettings("p", schema, ALICE)).toEqual({
            greeting: "yo",
            count: 5, // clamped to max
        });
    });
    it("does not read another account's values or the bare legacy key", () => {
        localStorage.setItem(
            "quark.plugin.p.settings",
            JSON.stringify({ greeting: "legacy", count: 1 }),
        );
        localStorage.setItem(
            settingsStorageKey("p", ALICE),
            JSON.stringify({ greeting: "alice", count: 3 }),
        );
        expect(readPluginSettings("p", schema, BOB)).toEqual({
            greeting: "hi",
            count: 2,
        });
        expect(readPluginSettings("p", schema, null)).toEqual({
            greeting: "hi",
            count: 2,
        });
    });
});

describe("writePluginSettings", () => {
    it("coerces, persists, and returns the coerced object", () => {
        const out = writePluginSettings(
            "p",
            schema,
            {
                greeting: "yo",
                count: "4",
            },
            ALICE,
        );
        expect(out).toEqual({ greeting: "yo", count: 4 });
        expect(readPluginSettings("p", schema, ALICE)).toEqual({
            greeting: "yo",
            count: 4,
        });
    });
    it("round-trips through the same key hostApi uses", () => {
        writePluginSettings(
            "quark.slash-fun",
            schema,
            {
                greeting: "x",
                count: 1,
            },
            ALICE,
        );
        const raw = localStorage.getItem(
            settingsStorageKey("quark.slash-fun", ALICE),
        );
        expect(JSON.parse(raw!)).toEqual({ greeting: "x", count: 1 });
    });
    it("keeps accounts isolated and writes nothing without an account", () => {
        writePluginSettings(
            "p",
            schema,
            { greeting: "alice", count: 1 },
            ALICE,
        );
        writePluginSettings("p", schema, { greeting: "bob", count: 2 }, BOB);
        writePluginSettings("p", schema, { greeting: "none", count: 3 }, null);
        expect(readPluginSettings("p", schema, ALICE).greeting).toBe("alice");
        expect(readPluginSettings("p", schema, BOB).greeting).toBe("bob");
        expect(localStorage.getItem("quark.plugin.p.settings")).toBeNull();
    });
});
