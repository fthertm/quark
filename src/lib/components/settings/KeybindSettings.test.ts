import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { mount, unmount, flushSync } from "svelte";
import type { GlobalHotkeyStatus } from "$lib/keybinds/globalHotkeys";

const hotkeys = vi.hoisted(() => ({
    state: { status: null as GlobalHotkeyStatus | null },
}));
vi.mock("$lib/keybinds/desktopHotkeys.svelte", () => ({
    globalHotkeysState: hotkeys.state,
}));
vi.mock("$lib/stores/voiceCall.svelte", () => ({ refreshMicGate: vi.fn() }));

import KeybindSettings from "./KeybindSettings.svelte";
import {
    keybindsState,
    resetAllKeybinds,
    setGlobalVoiceKeybinds,
    setKeybind,
} from "$lib/stores/keybinds.svelte";
import { parseBinding } from "$lib/keybinds/keybinds";
import { t } from "$lib/i18n";

let instance: Record<string, unknown> | null = null;
let host: HTMLElement | null = null;

function render(status: GlobalHotkeyStatus | null) {
    hotkeys.state.status = status;
    host = document.createElement("div");
    document.body.appendChild(host);
    instance = mount(KeybindSettings, { target: host });
    flushSync();
    return host;
}

const toggle = () =>
    host!.querySelector<HTMLButtonElement>(
        `[role="switch"][aria-label="${t("keybinds.globalVoice")}"]`,
    );

beforeEach(() => {
    localStorage.clear();
    resetAllKeybinds();
    setGlobalVoiceKeybinds(false);
    vi.clearAllMocks();
});

afterEach(() => {
    if (instance) unmount(instance);
    host?.remove();
    instance = null;
    host = null;
});

describe("Work when Quark isn't focused", () => {
    it("is absent outside the desktop app", () => {
        const el = render(null);
        expect(el.textContent).not.toContain(t("keybinds.globalVoice"));
    });

    it("switches the setting on and remembers it", () => {
        render({ state: "off" });
        toggle()!.click();
        flushSync();
        expect(keybindsState.globalVoice).toBe(true);
        expect(localStorage.getItem("quark.keybinds.global.v1")).toBe("1");
        expect(toggle()!.getAttribute("aria-checked")).toBe("true");
    });

    it("shows why the hook couldn't start", () => {
        setGlobalVoiceKeybinds(true);
        const el = render({ state: "error", error: "UIOHOOK_FAILURE" });
        expect(el.textContent).toContain("UIOHOOK_FAILURE");
    });
});
