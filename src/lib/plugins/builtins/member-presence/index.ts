// Built-in "member presence" plugin. Shows Discord-style presence in the
// member list: a Playing/Listening badge and second line from rich presence,
// the custom status message otherwise, and a hover tooltip with presence and
// last-active time. Read-only — nothing is uploaded.
//
// Originally from the quark-plugins repo plugin org.quark.community.member-presence.
// Written against the `quark` host API only — no client.ts, no DOM library.
import { t } from "$lib/i18n";
import type { Manifest } from "../../manifest";
import type {
    PluginModule,
    Disposable,
    MemberDecorator,
    MemberDecoration,
    PluginPresenceState,
    PluginPresence,
} from "../../types";

const MAX_SUBTITLE = 128;
const MINUTE = 6e4;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const REFRESH_MS = 6e4;

function presenceLabel(presence: string): string {
    switch (presence) {
        case "online":
            return "Online";
        case "unavailable":
            return "Away";
        case "offline":
            return "Offline";
        default:
            return "Offline";
    }
}

function isFiniteTimestamp(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function cleanStatusMessage(value: unknown): string {
    if (typeof value !== "string") return "";
    return String(value).replace(/\s+/g, " ").trim().slice(0, MAX_SUBTITLE);
}

function formatRelative(ms: number, now: number): string {
    const diff = now - ms;
    if (diff < MINUTE) return "Just now";
    if (diff < HOUR) {
        const count = Math.floor(diff / MINUTE);
        return `${count} minute${count === 1 ? "" : "s"} ago`;
    }
    if (diff < DAY) {
        const count = Math.floor(diff / HOUR);
        return `${count} hour${count === 1 ? "" : "s"} ago`;
    }
    if (diff < 7 * DAY) {
        const count = Math.floor(diff / DAY);
        return `${count} day${count === 1 ? "" : "s"} ago`;
    }
    return new Date(ms).toLocaleDateString();
}

function describeActivity(
    presence: PluginPresenceState | null,
    now: number = Date.now(),
): string | null {
    if (!presence) return null;
    if (presence.currentlyActive) return "Active now";
    if (isFiniteTimestamp(presence.lastActiveAt)) {
        if (presence.lastActiveAt > now) return "Active now";
        return `Last active ${formatRelative(presence.lastActiveAt, now)}`;
    }
    return null;
}

function isExpired(entry: PluginPresence, now: number): boolean {
    if (entry.kind === "activity" && typeof entry.until === "number") {
        return Number.isFinite(entry.until) && entry.until <= now;
    }
    if (
        entry.kind === "music" &&
        entry.progress &&
        Number.isFinite(entry.progress.until)
    ) {
        return entry.progress.until <= now;
    }
    return false;
}

function pickPrimaryPresence(
    entries: PluginPresence[],
    now: number = Date.now(),
): PluginPresence | null {
    const current = entries.filter((entry) => !isExpired(entry, now));
    if (current.length === 0) return null;
    return (
        current.find((entry) => entry.kind === "music") ?? current[0] ?? null
    );
}

function subtitleForRich(entry: PluginPresence): string | null {
    if (entry.kind === "music") {
        const track = String(entry.track || "")
            .trim()
            .slice(0, MAX_SUBTITLE);
        if (!track) return null;
        const artist =
            typeof entry.artist === "string" ? entry.artist.trim() : "";
        const line2 = artist ? `${track} \u2014 ${artist}` : track;
        return line2.slice(0, MAX_SUBTITLE) || null;
    }
    const name = String(entry.name || "")
        .trim()
        .slice(0, MAX_SUBTITLE);
    if (!name) return null;
    const extra =
        (typeof entry.details === "string" && entry.details.trim()) ||
        (typeof entry.state === "string" && entry.state.trim()) ||
        "";
    const line = extra ? `${name} \u2014 ${extra}` : name;
    return line.slice(0, MAX_SUBTITLE) || null;
}

function badgeForRich(entry: PluginPresence): string | null {
    if (entry.kind === "music") return "Listening";
    if (entry.kind === "activity") return "Playing";
    return null;
}

function formatClock(ms: number): string {
    const total = Math.max(0, Math.floor(ms / 1e3));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function musicProgressLine(
    progress: { since: number; until: number } | undefined,
    now: number,
): string | null {
    if (!progress) return null;
    const { since, until } = progress;
    if (
        !isFiniteTimestamp(since) ||
        !Number.isFinite(until) ||
        until <= since
    ) {
        return null;
    }
    if (now >= until) return null;
    if (now >= since) {
        return `${formatClock(now - since)} of ${formatClock(until - since)}`;
    }
    return "Starting soon";
}

function activityTimeLine(entry: PluginPresence, now: number): string | null {
    if (entry.kind === "activity") {
        if (typeof entry.since === "number" && isFiniteTimestamp(entry.since)) {
            if (entry.since <= now) {
                const diff = now - entry.since;
                if (diff < MINUTE) return "Started just now";
                if (diff < HOUR) {
                    const count = Math.floor(diff / MINUTE);
                    return `For ${count} minute${count === 1 ? "" : "s"}`;
                }
                if (diff < DAY) {
                    const count = Math.floor(diff / HOUR);
                    return `For ${count} hour${count === 1 ? "" : "s"}`;
                }
            }
        }
        if (typeof entry.until === "number" && Number.isFinite(entry.until)) {
            if (entry.until > now) {
                const diff = entry.until - now;
                if (diff < HOUR) {
                    const count = Math.max(1, Math.ceil(diff / MINUTE));
                    return `${count} minute${count === 1 ? "" : "s"} left`;
                }
            }
        }
    }
    return null;
}

function detailLinesForRich(
    entry: PluginPresence,
    now: number = Date.now(),
): string[] {
    if (entry.kind === "music") {
        const lines: string[] = [];
        const artist =
            typeof entry.artist === "string" ? entry.artist.trim() : "";
        const head = artist
            ? `Listening to ${entry.track} by ${artist}`
            : `Listening to ${entry.track}`;
        lines.push(head);
        if (typeof entry.album === "string" && entry.album.trim()) {
            lines.push(`On ${entry.album.trim()}`);
        }
        if (typeof entry.playerName === "string" && entry.playerName.trim()) {
            lines.push(`Via ${entry.playerName.trim()}`);
        }
        const progress = musicProgressLine(entry.progress, now);
        if (progress) lines.push(progress);
        return lines;
    }
    const lines = [`Playing ${entry.name}`];
    if (typeof entry.details === "string" && entry.details.trim()) {
        lines.push(entry.details.trim());
    }
    if (
        typeof entry.state === "string" &&
        entry.state.trim() &&
        entry.state.trim() !== (entry.details?.trim() ?? "")
    ) {
        lines.push(entry.state.trim());
    }
    const time = activityTimeLine(entry, now);
    if (time) lines.push(time);
    return lines;
}

function decorationFor(
    presence: PluginPresenceState | null,
    rich: PluginPresence[],
    now: number = Date.now(),
): MemberDecoration | null {
    const primary = pickPrimaryPresence(rich, now);
    const activity = presence ? describeActivity(presence, now) : null;
    const label = presence ? presenceLabel(presence.presence) : "Offline";
    if (primary) {
        const subtitle = subtitleForRich(primary);
        if (subtitle) {
            const tooltip = [
                detailLinesForRich(primary, now).join("\n"),
                presence?.statusMsg
                    ? `Status: ${cleanStatusMessage(presence.statusMsg)}`
                    : null,
                `${
                    label
                }${activity && activity !== "Active now" ? ` \u2014 ${activity}` : ""}`,
            ]
                .filter((line) => !!line)
                .join("\n");
            return {
                badge: badgeForRich(primary) ?? undefined,
                subtitle,
                tooltip: tooltip || undefined,
            };
        }
    }
    const status = presence ? cleanStatusMessage(presence.statusMsg) : "";
    if (status) {
        const tooltip = [
            status,
            `${label}${activity ? ` \u2014 ${activity}` : ""}`,
        ].join("\n");
        return { subtitle: status, tooltip };
    }
    if (presence) {
        const tooltip = activity ? `${label} \u2014 ${activity}` : label;
        return { tooltip };
    }
    return null;
}

function decorationOf(
    quark: {
        matrix: { getPresence(userId: string): PluginPresenceState | null };
        presence: { get(userId?: string): PluginPresence[] };
    },
    userId: string,
): MemberDecoration | null {
    let presence: PluginPresenceState | null = null;
    try {
        presence = quark.matrix.getPresence(userId);
    } catch (error) {
        console.warn("[member-presence] could not read presence", error);
        presence = null;
    }
    let rich: PluginPresence[] = [];
    try {
        rich = quark.presence.get(userId) ?? [];
    } catch (error) {
        console.warn("[member-presence] could not read rich presence", error);
        rich = [];
    }
    try {
        return decorationFor(presence, rich, Date.now());
    } catch (error) {
        console.warn("[member-presence] could not shape presence", error);
        return null;
    }
}

export const manifest: Manifest = {
    id: "org.quark.community.member-presence",
    name: t("memberPresence.name"),
    version: "1.0.0",
    description: t("memberPresence.description"),
    author: "Quark community",
    entry: "builtin",
    capabilities: [],
};

let disposables: Disposable[] = [];
let pending: number | null = null;
let timer: number | null = null;
let disposed = false;

export const plugin: PluginModule = {
    onload(quark) {
        const decorate: MemberDecorator = (ctx) => {
            return decorationOf(
                quark as unknown as {
                    matrix: {
                        getPresence(userId: string): PluginPresenceState | null;
                    };
                    presence: { get(userId?: string): PluginPresence[] };
                },
                ctx.userId,
            );
        };
        disposables.push(quark.members.decorate(decorate));

        const doRefresh = () => {
            pending = null;
            if (disposed) return;
            try {
                quark.members.refresh();
            } catch (error) {
                console.warn("[member-presence] could not refresh", error);
            }
        };

        // Sync fires often; coalesce bursts into one re-render.
        const refresh = () => {
            if (disposed || pending !== null) return;
            pending = window.setTimeout(doRefresh, 500);
        };

        disposables.push(
            quark.events.on("sync", refresh),
            quark.events.on("room-enter", refresh),
            quark.events.on("room-update", refresh),
        );

        timer = window.setInterval(doRefresh, REFRESH_MS);
        doRefresh();
    },
    onunload() {
        disposed = true;
        if (pending !== null) {
            window.clearTimeout(pending);
            pending = null;
        }
        if (timer !== null) {
            window.clearInterval(timer);
            timer = null;
        }
        for (const d of disposables) d.dispose();
        disposables = [];
    },
};
