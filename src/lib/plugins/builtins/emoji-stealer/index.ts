// Built-in "emoji stealer" plugin. Right-click (desktop) or long-press (touch)
// a custom emoji, reaction or sticker in the timeline to copy it into your
// personal pack or a room/space pack you can edit. A "Steal emoji / sticker"
// message action does the same for a whole message.
//
// Originally from the quark-plugins repo plugin com.fatihertem.quark.emoji-stealer.
// Pack reads/writes go through quark.unsafe.getClient() (full-trust escape
// hatch) because the curated matrix.* API does not cover state events or
// account data. Declared as the "unsafe" capability.
// Written against the `quark` host API only — no client.ts, no DOM library.
import { t } from "$lib/i18n";
import type { Manifest } from "../../manifest";
import type { PluginModule, Disposable, PluginEventImage } from "../../types";

const DROPPED_STICKER_ATTR = "data-sticker-event-id";

const SETTINGS = [
    {
        key: "rightClick",
        type: "toggle" as const,
        label: t("emojiStealer.rightClickToSteal"),
        default: true,
        description: t("emojiStealer.rightClickToStealDesc"),
    },
    {
        key: "longPress",
        type: "toggle" as const,
        label: t("emojiStealer.longPressToSteal"),
        default: true,
        description: t("emojiStealer.longPressToStealDesc"),
    },
    {
        key: "reactions",
        type: "toggle" as const,
        label: t("emojiStealer.includeReactions"),
        default: true,
        description: t("emojiStealer.includeReactionsDesc"),
    },
    {
        key: "messageAction",
        type: "toggle" as const,
        label: t("emojiStealer.stealEmojiMessageAction"),
        default: true,
        description: t("emojiStealer.stealEmojiMessageActionDesc"),
    },
];

const ROOM_PACK_TYPE = "m.room.image_pack";
const LEGACY_ROOM_PACK_TYPE = "im.ponies.room_emotes";
const USER_PACK_TYPE = "im.ponies.user_emotes";
const USER_DEST = "user";
const LONG_PRESS_MS = 450;
const MOVE_TOLERANCE_PX = 10;
const SHORTCODE_RE = /^[A-Za-z0-9_.+-]+$/;
const PREVIEW_PX = 96;
const SMALL_IMAGE_PX = 96;
const ICON =
    "M18 9V7h-2V2.84C14.77 2.3 13.42 2 11.99 2 6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12c0-1.05-.17-2.05-.47-3H18zm-2.5-1c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm-7 0c.83 0 1.5.67 1.5 1.5S9.33 11 8.5 11 7 10.33 7 9.5 7.67 8 8.5 8zm3.5 9.5c-2.33 0-4.31-1.46-5.11-3.5h10.22c-.8 2.04-2.78 3.5-5.11 3.5zM22 3h2v2h-2v2h-2V5h-2V3h2V1h2v2z";

// Minimal structural type for the raw SDK client exposed via quark.unsafe.
// Only the members this plugin actually uses are listed.
interface EmojiStealerClient {
    getUserId(): string;
    getRooms(): EmojiStealerRoom[];
    getAccountData(type: string): { getContent(): unknown } | null;
    getHomeserverUrl(): string;
    getStateEvent(
        roomId: string,
        type: string,
        stateKey: string,
    ): Promise<{ getContent(): unknown } | null>;
    sendStateEvent(
        roomId: string,
        type: string,
        content: unknown,
        stateKey: string,
    ): Promise<void>;
    setAccountData(type: string, content: unknown): Promise<void>;
}

interface EmojiStealerRoom {
    getMyMembership(): string;
    isSpaceRoom(): boolean;
    readonly name: string | null;
    readonly roomId: string;
    currentState: EmojiStealerEventMap;
    getLiveTimeline(): { getState(key: string): EmojiStealerEventMap | null };
}

interface EmojiStealerEventMap {
    getStateEvents(type: string): EmojiStealerEvent[];
    maySendStateEvent(type: string, userId: string): boolean;
}

interface EmojiStealerEvent {
    getStateKey(): string;
    getContent(): unknown;
}

type Candidate = PluginEventImage & { roomId: string };

type StealDest = {
    id: string;
    kind: string;
    label: string;
    sub: string;
    roomId?: string;
    stateKey?: string;
    newPackName?: string;
};

export const manifest: Manifest = {
    id: "quark.emoji-stealer",
    name: t("emojiStealer.name"),
    version: "1.0.0",
    description: t("emojiStealer.description"),
    author: "Quark",
    entry: "builtin",
    capabilities: ["ui", "messages:read", "unsafe"],
    settings: SETTINGS,
};

let disposables: Disposable[] = [];
let popover: Disposable | null = null;
let teardown: (() => void) | null = null;
let lastOpen = 0;
let previewGen = 0;
const blobUrls = new Set<string>();

export const plugin: PluginModule = {
    onload(quark) {
        quark.settings.define(manifest.settings!);
        const setting = (k: string) => quark.settings.get(k, true);
        const client = () =>
            quark.unsafe.getClient() as EmojiStealerClient | null;

        // ----- Matrix helpers (live SDK objects stay inside this block) -----

        function roomState(room: EmojiStealerRoom): EmojiStealerEventMap {
            try {
                return (
                    room.getLiveTimeline().getState("f") || room.currentState
                );
            } catch {
                return room.currentState;
            }
        }

        /** Every pack in a room as { stateKey, content }, stable and legacy
         *  events merged per state key. */
        function roomPacks(room: EmojiStealerRoom) {
            const st = roomState(room);
            const byKey = new Map<
                string,
                { stable?: unknown; legacy?: unknown }
            >();
            const collect = (type: string, field: "stable" | "legacy") => {
                const evs = st ? st.getStateEvents(type) : [];
                const list = Array.isArray(evs) ? evs : evs ? [evs] : [];
                for (const ev of list) {
                    const key = ev.getStateKey() || "";
                    const entry = byKey.get(key) || {};
                    entry[field] = ev.getContent() || {};
                    byKey.set(key, entry);
                }
            };
            collect(ROOM_PACK_TYPE, "stable");
            collect(LEGACY_ROOM_PACK_TYPE, "legacy");
            return [...byKey].map(
                ([stateKey, entry]) =>
                    ({
                        stateKey,
                        content: mergePack(entry.stable, entry.legacy) || {},
                    }) as { stateKey: string; content: unknown },
            );
        }

        /** Destinations the user can write to: personal pack first, then every
         *  pack in joined spaces, then joined rooms. A writable room with no pack
         *  yet gets one entry for a new default pack (state key ""). */
        function listDestinations(): StealDest[] {
            const c = client();
            if (!c) return [];
            const me = c.getUserId();
            const dests: StealDest[] = [
                {
                    id: USER_DEST,
                    kind: "user",
                    label: t("emojiStealer.myEmojis"),
                    sub: t("emojiStealer.personalPack"),
                },
            ];
            const rooms = c
                .getRooms()
                .filter((r) => r.getMyMembership() === "join")
                .filter((r) => {
                    const st = roomState(r);
                    return st && st.maySendStateEvent(ROOM_PACK_TYPE, me);
                })
                .sort((a, b) => {
                    const sa = a.isSpaceRoom() ? 0 : 1;
                    const sb = b.isSpaceRoom() ? 0 : 1;
                    return (
                        sa - sb || (a.name || "").localeCompare(b.name || "")
                    );
                });
            for (const room of rooms) {
                const kind = room.isSpaceRoom()
                    ? t("emojiStealer.space")
                    : t("emojiStealer.room");
                const roomName = room.name || room.roomId;
                const packs = roomPacks(room);
                if (packs.length === 0) {
                    dests.push({
                        id: room.roomId + "|",
                        kind: "room",
                        roomId: room.roomId,
                        stateKey: "",
                        label: roomName,
                        sub: t("emojiStealer.newPack", { kind }),
                        newPackName: t("emojiStealer.defaultPackName", {
                            roomName,
                        }),
                    });
                    continue;
                }
                for (const pack of packs) {
                    const stateKey = pack.stateKey;
                    const packContent = pack.content as {
                        pack?: { display_name?: string };
                    };
                    const packName =
                        packContent.pack?.display_name ||
                        (typeof stateKey === "string" && stateKey
                            ? stateKey
                            : "") ||
                        roomName + " Emojis";
                    dests.push({
                        id: room.roomId + "|" + stateKey,
                        kind: "room",
                        roomId: room.roomId,
                        stateKey,
                        label: roomName,
                        sub:
                            packs.length > 1
                                ? t("emojiStealer.packIn", {
                                      kind,
                                      packName,
                                  })
                                : kind,
                        newPackName: packName,
                    });
                }
            }
            return dests;
        }

        /** One pack's content from its stable and legacy state events, merged
         *  the way Quark does: stable wins per key, and an empty stable event
         *  deletes the pack whatever the legacy one holds. */
        function mergePack(
            stable: unknown,
            legacy: unknown,
        ): { pack?: unknown; images?: unknown } | null {
            if (stable == null) {
                return (legacy as { pack?: unknown; images?: unknown }) ?? null;
            }
            if (!hasPackContent(stable) || !hasPackContent(legacy)) {
                return stable as { pack?: unknown; images?: unknown };
            }
            const legacyObj = legacy as { pack?: unknown; images?: unknown };
            const stableObj = stable as { pack?: unknown; images?: unknown };
            return {
                ...legacyObj,
                ...stableObj,
                pack: {
                    ...(legacyObj.pack as object | undefined),
                    ...(stableObj.pack as object | undefined),
                },
                images: {
                    ...(legacyObj.images as object | undefined),
                    ...(stableObj.images as object | undefined),
                },
            };
        }

        function hasPackContent(content: unknown): boolean {
            return (
                !!content &&
                typeof content === "object" &&
                !Array.isArray(content) &&
                ("pack" in content || "images" in content)
            );
        }

        async function readPack(dest: StealDest): Promise<unknown> {
            const c = client();
            if (!c) return {};
            if (dest.kind === "user") {
                const ev = c.getAccountData(USER_PACK_TYPE);
                return (ev && ev.getContent()) || {};
            }
            const roomId = dest.roomId!;
            const stateKey = dest.stateKey!;
            const read = (type: string) =>
                c.getStateEvent(roomId, type, stateKey).catch((e: unknown) => {
                    if (isNotFound(e)) return null;
                    throw e;
                });
            const [stable, legacy] = await Promise.all([
                read(ROOM_PACK_TYPE),
                read(LEGACY_ROOM_PACK_TYPE),
            ]);
            return mergePack(stable, legacy) || {};
        }

        async function writePack(dest: StealDest, content: unknown) {
            const c = client();
            if (!c) return;
            if (dest.kind === "user") {
                await c.setAccountData(USER_PACK_TYPE, content);
            } else {
                await c.sendStateEvent(
                    dest.roomId!,
                    ROOM_PACK_TYPE,
                    content,
                    dest.stateKey!,
                );
            }
        }

        /** A plain-HTTP thumbnail URL for an mxc, the same shape the app uses
         *  for its own emoji pickers. Null when it is not an mxc or not logged in. */
        function mxcPreview(mxc: string | null | undefined): string | null {
            const m = /^mxc:\/\/([^/]+)\/([^/?#]+)$/.exec(mxc || "");
            const c = client();
            if (!m || !c) return null;
            return (
                c.getHomeserverUrl() +
                "/_matrix/client/v1/media/thumbnail/" +
                encodeURIComponent(m[1]) +
                "/" +
                encodeURIComponent(m[2]) +
                "?width=" +
                PREVIEW_PX +
                "&height=" +
                PREVIEW_PX +
                "&method=scale&animated=true"
            );
        }

        function isNotFound(e: unknown): boolean {
            if (!e || typeof e !== "object") return false;
            const obj = e as Record<string, unknown>;
            if ("httpStatus" in obj && obj.httpStatus === 404) return true;
            if (obj.errcode === "M_NOT_FOUND") return true;
            const data = obj.data;
            if (data && typeof data === "object") {
                const dataObj = data as Record<string, unknown>;
                if (dataObj.errcode === "M_NOT_FOUND") return true;
            }
            return false;
        }

        // ----- Candidates from the host -----

        /** The host's candidates for a message or row, minus the kinds the user
         *  turned off, each tagged with its room. */
        function usableCandidates(
            roomId: string,
            eventId: string,
        ): Candidate[] {
            let raw: PluginEventImage[] = [];
            try {
                raw = quark.matrix.getEventImages(roomId, eventId) || [];
            } catch {
                return [];
            }
            const seen = new Set<string>();
            const out: Candidate[] = [];
            for (const c of raw) {
                if (!c || (!c.mxc && !c.sourceEventId)) continue;
                if (c.kind === "reaction" && !setting("reactions")) continue;
                const key = [
                    c.kind,
                    c.mxc || c.sourceEventId,
                    c.shortcode || "",
                ].join("|");
                if (seen.has(key)) continue;
                seen.add(key);
                out.push({ ...c, roomId });
            }
            return out;
        }

        function roomIdOf(row: Element): string | null {
            const marked = row.querySelector("[data-sticker-room-id]");
            const fromRow = marked
                ? marked.getAttribute("data-sticker-room-id")
                : null;
            return fromRow || quark.navigation.getActiveRoomId() || null;
        }

        /** The candidate a pointer at `target` means, or null. Only timeline
         *  rows count, so the emoji picker and pack settings are left alone. */
        function candidateAt(target: EventTarget | null): Candidate | null {
            if (!(target instanceof Element)) return null;
            const row = target.closest("[data-event-id]");
            if (!row) return null;
            const eventId = row.getAttribute("data-event-id");
            if (!eventId) return null;
            const roomId = roomIdOf(row);
            if (!roomId) return null;
            const cands = usableCandidates(roomId, eventId);
            if (cands.length === 0) return null;
            const within = (node: Element | null) =>
                node && row.contains(node) ? node : null;

            // A sticker dropped onto the message.
            const dropped = within(
                target.closest("[" + DROPPED_STICKER_ATTR + "]"),
            );
            if (dropped) {
                const src = dropped.getAttribute(DROPPED_STICKER_ATTR);
                const hit = cands.find(
                    (c) =>
                        c.kind === "attachedSticker" && c.sourceEventId === src,
                );
                if (hit) return hit;
            }

            // A reaction button, matched by its shortcode; an inline emoji by its.
            const button = within(target.closest("button"));
            const image = within(
                target.closest("img, [role='img'], [data-mx-emoticon]"),
            );
            const label = labelOf(image) || (button ? labelOf(button) : "");
            if (label) {
                const kind = button ? "reaction" : "emoticon";
                const hit = cands.find(
                    (c) => c.kind === kind && c.shortcode === label,
                );
                if (hit) return hit;
            }

            // The message's own sticker (its image, not an emoji or a reaction).
            if (image && !button && !image.hasAttribute("data-mx-emoticon")) {
                const sticker = cands.find((c) => c.kind === "sticker");
                if (sticker) return sticker;
            }

            // Unlabelled small image with exactly one candidate: that one.
            if (image && cands.length === 1) {
                const r = image.getBoundingClientRect();
                if (r.width <= SMALL_IMAGE_PX && r.height <= SMALL_IMAGE_PX) {
                    return cands[0];
                }
            }
            return null;
        }

        // ----- Pure helpers -----

        function cleanShortcode(raw: string): string {
            const s = String(raw || "")
                .trim()
                .replace(/^:+|:+$/g, "")
                .replace(/\s+/g, "_")
                .replace(/[^A-Za-z0-9_.+-]/g, "");
            return s || "emoji";
        }

        function defaultShortcode(cand: Candidate): string {
            const isSticker =
                cand.kind === "sticker" || cand.kind === "attachedSticker";
            if (cand.shortcode) return cleanShortcode(cand.shortcode);
            const slug = String(cand.body || "")
                .replace(/\.(png|gif|webp|apng|jpe?g|svg)$/i, "")
                .toLowerCase()
                .replace(/[^a-z0-9_.+-]+/g, "_")
                .replace(/^_+|_+$/g, "");
            if (slug) return cleanShortcode(slug);
            return isSticker ? "sticker" : "emoji";
        }

        function pickInfo(info: unknown): Record<string, unknown> | undefined {
            if (!info || typeof info !== "object") return undefined;
            const out: Record<string, unknown> = {};
            const infoObj = info as Record<string, unknown>;
            for (const k of ["w", "h", "mimetype", "size"]) {
                if (infoObj[k] !== undefined && infoObj[k] !== null) {
                    out[k] = infoObj[k];
                }
            }
            return Object.keys(out).length ? out : undefined;
        }

        function labelOf(node: Element | null): string {
            if (!node) return "";
            const raw =
                node.getAttribute("title") ||
                node.getAttribute("aria-label") ||
                node.getAttribute("alt") ||
                node.getAttribute("data-mx-emoticon") ||
                "";
            return raw.trim().replace(/^:+|:+$/g, "");
        }

        // ----- Popover UI -----

        function closePopover() {
            previewGen++;
            for (const url of blobUrls) URL.revokeObjectURL(url);
            blobUrls.clear();
            if (popover) popover.dispose();
            popover = null;
        }

        /** Point `img` at a preview of `cand`: its mxc thumbnail, or a
         *  decrypted copy of the encrypted media. */
        function loadPreview(cand: Candidate, img: HTMLImageElement) {
            const gen = previewGen;
            const direct = cand.mxc ? mxcPreview(cand.mxc) : null;
            if (direct) {
                img.src = direct;
                return;
            }
            if (!cand.sourceEventId) return;
            quark.matrix
                .getMedia(cand.roomId, cand.sourceEventId)
                .then(({ blob }) => {
                    if (gen !== previewGen) return;
                    const url = URL.createObjectURL(blob);
                    blobUrls.add(url);
                    img.src = url;
                })
                .catch(() => {
                    img.title = t("emojiStealer.previewUnavailable");
                });
        }

        const INPUT_STYLE =
            "width:100%;box-sizing:border-box;padding:6px 8px;border-radius:4px;border:1px solid var(--quark-divider);background:var(--quark-bg-dark);color:var(--quark-text-primary);font:inherit;font-size:14px;outline:none;";

        function el<K extends keyof HTMLElementTagNameMap>(
            tag: K,
            style?: string,
            props?: Record<string, unknown>,
        ): HTMLElementTagNameMap[K] {
            const node = document.createElement(tag);
            if (style) node.style.cssText = style;
            if (props) Object.assign(node, props);
            return node as HTMLElementTagNameMap[K];
        }

        function renderSteal(
            root: HTMLElement,
            cand: Candidate,
            candidates?: Candidate[],
        ) {
            root.style.cssText =
                "width:300px;max-width:calc(100vw - 16px);padding:12px;display:flex;flex-direction:column;gap:10px;color:var(--quark-text-primary);font-size:14px;";

            if (candidates && candidates.length > 1) {
                const grid = el(
                    "div",
                    "display:flex;flex-wrap:wrap;gap:6px;padding-bottom:8px;border-bottom:1px solid var(--quark-divider);",
                );
                for (const c of candidates) {
                    const active = c === cand;
                    const b = el(
                        "button",
                        "padding:4px;border-radius:6px;cursor:pointer;background:" +
                            (active ? "var(--quark-bg-hover)" : "transparent") +
                            ";border:1px solid " +
                            (active
                                ? "rgb(var(--quark-accent-rgb))"
                                : "transparent") +
                            ";",
                        { type: "button", title: c.shortcode || c.body || "" },
                    );
                    const thumb = el(
                        "img",
                        "width:28px;height:28px;object-fit:contain;display:block;",
                        { alt: "" },
                    );
                    loadPreview(c, thumb);
                    b.appendChild(thumb);
                    b.addEventListener("click", () => {
                        root.replaceChildren();
                        renderSteal(root, c, candidates);
                    });
                    grid.appendChild(b);
                }
                root.appendChild(grid);
            }

            const shortcode = defaultShortcode(cand);
            const head = el("div", "display:flex;align-items:center;gap:10px;");
            const preview = el(
                "img",
                "width:48px;height:48px;object-fit:contain;flex-shrink:0;border-radius:4px;background:var(--quark-bg-dark);",
                { alt: shortcode },
            );
            loadPreview(cand, preview);
            head.appendChild(preview);
            const fieldWrap = el(
                "label",
                "flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;",
            );
            fieldWrap.appendChild(
                el(
                    "span",
                    "font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.02em;color:var(--quark-text-secondary);",
                    { textContent: t("emojiStealer.shortcode") },
                ),
            );
            const input = el("input", INPUT_STYLE, {
                value: shortcode,
                spellcheck: false,
                autocomplete: "off",
            });
            input.setAttribute("autocapitalize", "off");
            head.appendChild(fieldWrap);
            root.appendChild(head);

            const dests = listDestinations();
            let selected =
                dests.find(
                    (d) => d.id === quark.storage.get("lastDest", USER_DEST),
                ) || dests[0];

            root.appendChild(
                el(
                    "span",
                    "font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.02em;color:var(--quark-text-secondary);",
                    { textContent: t("emojiStealer.addTo") },
                ),
            );
            let filter: HTMLInputElement | null = null;
            if (dests.length > 6) {
                filter = el("input", INPUT_STYLE, {
                    placeholder: t("emojiStealer.searchRooms"),
                });
                root.appendChild(filter);
            }
            const list = el(
                "div",
                "display:flex;flex-direction:column;gap:2px;max-height:216px;overflow-y:auto;overscroll-behavior:contain;",
                { role: "listbox" },
            );
            root.appendChild(list);

            const status = el(
                "div",
                "font-size:12px;min-height:0;color:var(--quark-text-secondary);",
            );
            root.appendChild(status);

            const actions = el(
                "div",
                "display:flex;justify-content:flex-end;gap:8px;",
            );
            const cancel = el(
                "button",
                "padding:6px 12px;border-radius:4px;border:0;background:transparent;color:var(--quark-text-primary);cursor:pointer;font:inherit;",
                { type: "button", textContent: t("emojiStealer.cancel") },
            );
            const submit = el(
                "button",
                "padding:6px 14px;border-radius:4px;border:0;background:rgb(var(--quark-accent-fill-rgb, var(--quark-accent-rgb)));color:#fff;cursor:pointer;font:inherit;font-weight:600;",
                { type: "button", textContent: t("emojiStealer.steal") },
            );
            actions.append(cancel, submit);
            root.appendChild(actions);

            let confirmOverwrite = false;
            let busy = false;
            const setStatus = (text: string, tone?: "error" | "warn") => {
                status.textContent = text || "";
                status.style.color =
                    tone === "error"
                        ? "rgb(var(--quark-danger-rgb))"
                        : tone === "warn"
                          ? "rgb(var(--quark-warning-rgb))"
                          : "var(--quark-text-secondary)";
            };
            const resetConfirm = () => {
                confirmOverwrite = false;
                submit.textContent = t("emojiStealer.steal");
                setStatus("");
            };

            function drawList() {
                const q = filter ? filter.value.trim().toLowerCase() : "";
                list.replaceChildren();
                for (const d of dests) {
                    if (
                        q &&
                        d.kind !== "user" &&
                        !(d.label + " " + d.sub).toLowerCase().includes(q)
                    ) {
                        continue;
                    }
                    const active = d === selected;
                    const row = el(
                        "button",
                        "display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;text-align:left;padding:6px 8px;border-radius:4px;border:0;cursor:pointer;font:inherit;color:var(--quark-text-primary);background:" +
                            (active ? "var(--quark-bg-hover)" : "transparent") +
                            ";box-shadow:" +
                            (active
                                ? "inset 3px 0 0 rgb(var(--quark-accent-rgb))"
                                : "none") +
                            ";",
                        { type: "button" },
                    );
                    row.setAttribute("role", "option");
                    row.setAttribute("aria-selected", String(active));
                    row.appendChild(
                        el(
                            "span",
                            "font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;",
                            { textContent: d.label },
                        ),
                    );
                    row.appendChild(
                        el(
                            "span",
                            "font-size:12px;color:var(--quark-text-muted);",
                            { textContent: d.sub },
                        ),
                    );
                    row.addEventListener("click", () => {
                        selected = d;
                        resetConfirm();
                        drawList();
                    });
                    list.appendChild(row);
                }
                if (!list.firstChild) {
                    list.appendChild(
                        el(
                            "div",
                            "padding:6px 8px;color:var(--quark-text-muted);",
                            { textContent: t("emojiStealer.noMatches") },
                        ),
                    );
                }
            }
            drawList();
            if (filter) filter.addEventListener("input", drawList);
            input.addEventListener("input", resetConfirm);

            async function doSteal() {
                if (busy || !selected) return;
                const name = (input as HTMLInputElement).value
                    .trim()
                    .replace(/^:+|:+$/g, "");
                if (!SHORTCODE_RE.test(name)) {
                    setStatus(t("emojiStealer.invalidShortcode"), "error");
                    return;
                }
                busy = true;
                (submit as HTMLButtonElement).disabled = true;
                (submit as HTMLButtonElement).style.opacity = "0.6";
                try {
                    const dest = selected;
                    const current = await readPack(dest);
                    const images = {
                        ...((current as { images?: Record<string, unknown> })
                            .images || {}),
                    };
                    const existing = images[name];
                    const candMxc = cand.mxc;
                    if (
                        candMxc &&
                        existing &&
                        (existing as { url?: string }).url === candMxc
                    ) {
                        setStatus(
                            t("emojiStealer.alreadyInPack", { name }),
                            "warn",
                        );
                        return;
                    }
                    if (existing && !confirmOverwrite) {
                        confirmOverwrite = true;
                        (submit as HTMLButtonElement).textContent = t(
                            "emojiStealer.replace",
                        );
                        setStatus(
                            t("emojiStealer.alreadyExists", { name }),
                            "warn",
                        );
                        return;
                    }
                    let mxc = candMxc;
                    let info = pickInfo(cand.info);
                    if (!mxc) {
                        const media = await quark.matrix.getMedia(
                            cand.roomId,
                            cand.sourceEventId!,
                        );
                        const type =
                            media.mimetype ||
                            media.blob.type ||
                            "application/octet-stream";
                        const up = await quark.matrix.uploadMedia(media.blob, {
                            name,
                            type,
                        });
                        mxc = up.mxcUrl;
                        info = {
                            ...(info || {}),
                            mimetype: type,
                            size: media.blob.size,
                        };
                    }
                    if (
                        existing &&
                        (existing as { url?: string }).url === mxc
                    ) {
                        setStatus(
                            t("emojiStealer.alreadyInPack", { name }),
                            "warn",
                        );
                        return;
                    }
                    const sticker =
                        cand.kind === "sticker" ||
                        cand.kind === "attachedSticker";
                    const image = {
                        url: mxc,
                        usage: [sticker ? "sticker" : "emoticon"],
                    } as Record<string, unknown>;
                    if (info) image["info"] = info;
                    images[name] = image;
                    const pack = {
                        ...(((current as { pack?: unknown }).pack || {}) as
                            Record<string, unknown> | undefined),
                    } as Record<string, unknown>;
                    if (!pack["display_name"]) {
                        pack["display_name"] =
                            dest.kind === "user"
                                ? t("emojiStealer.myEmojis")
                                : (dest as { newPackName?: string })
                                      .newPackName;
                    }
                    await writePack(dest, {
                        ...((current as Record<string, unknown>) || {}),
                        pack,
                        images,
                    });
                    quark.storage.set("lastDest", dest.id);
                    closePopover();
                    quark.ui.notify({
                        body: t("emojiStealer.addedTo", {
                            name,
                            destLabel:
                                dest.kind === "user"
                                    ? t("emojiStealer.yourEmojis")
                                    : dest.label,
                        }),
                    });
                } catch (e: unknown) {
                    const obj =
                        e && typeof e === "object"
                            ? (e as Record<string, unknown>)
                            : null;
                    const code =
                        obj && obj.errcode === "M_FORBIDDEN"
                            ? "M_FORBIDDEN"
                            : obj &&
                                typeof obj.data === "object" &&
                                obj.data !== null &&
                                (obj.data as Record<string, unknown>)
                                    .errcode === "M_FORBIDDEN"
                              ? "M_FORBIDDEN"
                              : undefined;
                    setStatus(
                        code === "M_FORBIDDEN"
                            ? t("emojiStealer.noPermission")
                            : t("emojiStealer.couldntAdd", {
                                  error:
                                      e instanceof Error
                                          ? e.message
                                          : String(e),
                              }),
                        "error",
                    );
                } finally {
                    busy = false;
                    (submit as HTMLButtonElement).disabled = false;
                    (submit as HTMLButtonElement).style.opacity = "";
                }
            }

            submit.addEventListener("click", doSteal);
            cancel.addEventListener("click", closePopover);
            input.addEventListener("keydown", (e: KeyboardEvent) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    doSteal();
                }
            });

            if (!matchMedia("(pointer: coarse)").matches) {
                requestAnimationFrame(() => {
                    (input as HTMLInputElement).focus();
                    (input as HTMLInputElement).select();
                });
            }
        }

        function openSteal(
            cand: Candidate,
            anchor: HTMLElement,
            candidates?: Candidate[],
        ) {
            if (!client()) return;
            const now = Date.now();
            if (now - lastOpen < 700) return;
            lastOpen = now;
            closePopover();
            popover = quark.ui.openPopover({
                anchor,
                render(root) {
                    renderSteal(root, cand, candidates);
                },
            });
        }

        // ----- Gestures (document, capture phase) -----

        let press: {
            timer: ReturnType<typeof setTimeout> | null;
            x: number;
            y: number;
            fired: boolean;
        } | null = null;

        function cancelPress() {
            if (press && press.timer) clearTimeout(press.timer);
            press = null;
        }

        function onContextMenu(e: MouseEvent) {
            const found = candidateAt(e.target);
            if (!found) return;
            const touchy =
                press !== null || matchMedia("(pointer: coarse)").matches;
            if (!setting(touchy ? "longPress" : "rightClick")) return;
            e.preventDefault();
            e.stopPropagation();
            openSteal(found, e.target as HTMLElement, [found]);
        }

        function onTouchStart(e: TouchEvent) {
            cancelPress();
            if (!setting("longPress") || e.touches.length !== 1) return;
            const target = e.target;
            const found = candidateAt(target);
            if (!found) return;
            e.stopPropagation();
            const t = e.touches[0];
            press = { x: t.clientX, y: t.clientY, fired: false, timer: null };
            press.timer = setTimeout(() => {
                if (!press) return;
                press.timer = null;
                press.fired = true;
                navigator.vibrate && navigator.vibrate(50);
                openSteal(found, target as HTMLElement, [found]);
            }, LONG_PRESS_MS);
        }

        function onTouchMove(e: TouchEvent) {
            if (!press || !press.timer) return;
            const t = e.touches[0];
            if (
                Math.hypot(t.clientX - press.x, t.clientY - press.y) >
                MOVE_TOLERANCE_PX
            ) {
                clearTimeout(press.timer);
                press.timer = null;
            }
        }

        function onTouchEnd(e: TouchEvent) {
            if (press && press.fired) {
                e.preventDefault();
                e.stopPropagation();
            }
            cancelPress();
        }

        const opts = { capture: true };
        const touchOpts = { capture: true, passive: false };
        document.addEventListener("contextmenu", onContextMenu, opts);
        document.addEventListener("touchstart", onTouchStart, touchOpts);
        document.addEventListener("touchmove", onTouchMove, touchOpts);
        document.addEventListener("touchend", onTouchEnd, touchOpts);
        document.addEventListener("touchcancel", cancelPress, opts);

        const style = document.createElement("style");
        style.textContent =
            "[data-event-id] img[data-mx-emoticon],[data-event-id] button img,[data-event-id] [" +
            DROPPED_STICKER_ATTR +
            "] img{-webkit-touch-callout:none;-webkit-user-drag:none;}";
        document.head.appendChild(style);

        teardown = () => {
            cancelPress();
            closePopover();
            document.removeEventListener("contextmenu", onContextMenu, opts);
            document.removeEventListener("touchstart", onTouchStart, touchOpts);
            document.removeEventListener("touchmove", onTouchMove, touchOpts);
            document.removeEventListener("touchend", onTouchEnd, touchOpts);
            document.removeEventListener("touchcancel", cancelPress, opts);
            style.remove();
        };

        // ----- Message action -----

        function rowFor(eventId: string) {
            return document.querySelector(
                '[data-event-id="' + CSS.escape(eventId) + '"]',
            );
        }

        quark.messages.addAction({
            id: "steal-emoji",
            label: t("emojiStealer.stealEmojiSticker"),
            icon: ICON,
            when({ roomId, eventId }) {
                if (!setting("messageAction")) return false;
                return usableCandidates(roomId, eventId).length > 0;
            },
            onSelect({ roomId, eventId }) {
                const cands = usableCandidates(roomId, eventId);
                const row = rowFor(eventId);
                if (cands.length === 0 || !row) {
                    quark.ui.notify({
                        body: t("emojiStealer.noCustomFound"),
                    });
                    return;
                }
                setTimeout(
                    () => openSteal(cands[0], row as HTMLElement, cands),
                    0,
                );
            },
        });
    },
    onunload() {
        if (teardown) teardown();
        teardown = null;
    },
};
