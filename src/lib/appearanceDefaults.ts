// Default appearance a deployment can set in config.json ("appearance"). These
// are only defaults: a value the user has chosen, on this device or synced
// from another, always wins. See OPS.md for the key reference.
//
// Loaded before the UI language is, so nothing here may import a module that
// calls t() at module level.

export interface AppearanceDefaults {
    /** "dark", "light", "amoled", or a quark-theme code. */
    theme?: string;
    /** Used when the user has not picked a language. */
    language?: string;
    rightAlignOwnBubbles?: boolean;
    bubbleAllMessages?: boolean;
    messageSpacing?: "none" | "compact" | "cozy" | "roomy";
    highlightMentions?: boolean;
    showNameColours?: boolean;
    keepSidebarOpen?: boolean;
    roomListStyle?: "channels" | "classic";
    splitHomeDms?: boolean;
    spaceClickOverview?: boolean;
    interfaceScale?: number;
    messageTextScale?: number;
    messageFont?: "system" | "inter" | "atkinson";
    timeClock?: "12h" | "24h";
    dateStyle?: "default" | "iso" | "dmy" | "mdy" | "custom";
    customDatePattern?: string;
    alwaysAbsolute?: boolean;
    reduceMotion?: boolean;
    threadPresentation?: "timeline" | "panel";
    replyPreviewStyle?: "connected" | "compact" | "expanded";
    usernameClickAction?: "mention" | "profile";
    timelineEmoteSize?: "default" | "20" | "24" | "32" | "48" | "64";
    captionPosition?: "above" | "below" | "inline" | "hidden";
    messageSwipeAction?: "none" | "reply";
    messageDoubleTapAction?: "none" | "react";
}

/** config.json key -> setting, for the on/off settings. */
const BOOLEAN_KEYS = {
    right_align_own_messages: "rightAlignOwnBubbles",
    bubble_all_messages: "bubbleAllMessages",
    highlight_mentions: "highlightMentions",
    show_name_colors: "showNameColours",
    keep_room_list_open: "keepSidebarOpen",
    split_home_dms: "splitHomeDms",
    open_overview_on_click: "spaceClickOverview",
    always_absolute_dates: "alwaysAbsolute",
    reduce_motion: "reduceMotion",
} as const;

const MAX_THEME_CHARS = 100_000;

function oneOf<const T extends string>(
    value: unknown,
    allowed: readonly T[],
): T | undefined {
    return allowed.find((a) => a === value);
}

function text(value: unknown, max: number): string | undefined {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return trimmed && trimmed.length <= max ? trimmed : undefined;
}

function percent(value: unknown): number | undefined {
    return typeof value === "number" && Number.isFinite(value)
        ? value
        : undefined;
}

/** Validates the "appearance" object, dropping anything malformed. Scales are
 *  clamped, and the theme code and date pattern checked, where they are used. */
export function parseAppearanceDefaults(raw: unknown): AppearanceDefaults {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const r = raw as Record<string, unknown>;
    const out: AppearanceDefaults = {
        theme: text(r.theme, MAX_THEME_CHARS),
        language: text(r.language, 35),
        roomListStyle: oneOf(r.room_list_style, ["channels", "classic"]),
        interfaceScale: percent(r.interface_scale),
        messageTextScale: percent(r.message_text_scale),
        messageFont: oneOf(r.message_font, ["system", "inter", "atkinson"]),
        timeClock: oneOf(r.time_format, ["12h", "24h"]),
        dateStyle: oneOf(r.date_format, [
            "default",
            "iso",
            "dmy",
            "mdy",
            "custom",
        ]),
        customDatePattern: text(r.custom_date_pattern, 100),
        messageSpacing: oneOf(r.message_spacing, [
            "none",
            "compact",
            "cozy",
            "roomy",
        ]),
        threadPresentation: oneOf(r.thread_presentation, ["timeline", "panel"]),
        replyPreviewStyle: oneOf(r.reply_preview_style, [
            "connected",
            "compact",
            "expanded",
        ]),
        usernameClickAction: oneOf(r.username_click_action, [
            "mention",
            "profile",
        ]),
        timelineEmoteSize: oneOf(r.timeline_emote_size, [
            "default",
            "20",
            "24",
            "32",
            "48",
            "64",
        ]),
        captionPosition: oneOf(r.caption_position, [
            "above",
            "below",
            "inline",
            "hidden",
        ]),
        messageSwipeAction: oneOf(r.message_swipe_action, ["none", "reply"]),
        messageDoubleTapAction: oneOf(r.message_double_tap_action, [
            "none",
            "react",
        ]),
    };
    for (const [key, setting] of Object.entries(BOOLEAN_KEYS)) {
        const value = r[key];
        if (typeof value === "boolean") out[setting] = value;
    }
    for (const k of Object.keys(out) as (keyof AppearanceDefaults)[]) {
        if (out[k] === undefined) delete out[k];
    }
    return out;
}
