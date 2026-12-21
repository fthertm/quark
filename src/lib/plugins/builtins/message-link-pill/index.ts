// Built-in "message link pill" plugin, contributed by a community author
// (originally org.quark.community.message-link-pill 1.1.0; the id is kept so an
// installed copy of the community plugin is superseded by this one). Swaps a
// raw matrix.to message link in the timeline for a compact pill naming where
// the message is: "#room" for a room, the other person's avatar and name for
// a DM. Only the anchor's visible content changes; the href, click handling
// and preview card stay core. Written against the `quark` host API only.
import { t } from "$lib/i18n";
import type { Manifest } from "../../manifest";
import type { PluginModule, Disposable, QuarkPluginApi } from "../../types";
import { installMessageLinkPills } from "./pills";
import { directRoomMap, resolvePillLabel, type PillLookups } from "./label";
import { MESSAGE_LINK_PILL_CSS } from "./styles";
import { parentSpaceMap, spacePathIds } from "$lib/utils/spaceTree";

export const manifest: Manifest = {
    id: "org.quark.community.message-link-pill",
    name: t("messageLinkPill.name"),
    version: "1.3.0",
    description: t("messageLinkPill.description"),
    author: "Quark community",
    entry: "builtin",
    capabilities: ["ui", "rooms:read"],
};

/** Lookups over quark.matrix, cached until the next room update. */
function createLookups(quark: QuarkPluginApi): PillLookups & { reset(): void } {
    let direct: Map<string, string> | null = null;
    let aliases: Map<string, string> | null = null;
    let spaces: {
        parents: Map<string, string[]>;
        names: Map<string, string>;
    } | null = null;

    // Joined spaces and their m.space.child lists (a child needs a non-empty
    // `via`, as in the room list).
    const spaceGraph = () => {
        if (spaces) return spaces;
        const joined = quark.matrix.getRooms().filter((r) => r.isSpace);
        const children = (id: string) =>
            quark.matrix
                .listState(id, "m.space.child")
                .filter(
                    (e) =>
                        Array.isArray(e.content.via) &&
                        e.content.via.length > 0,
                )
                .map((e) => e.stateKey);
        spaces = {
            parents: parentSpaceMap(
                joined.map((r) => r.roomId),
                children,
            ),
            names: new Map(joined.map((r) => [r.roomId, r.name])),
        };
        return spaces;
    };

    const aliasMap = () => {
        if (aliases) return aliases;
        aliases = new Map();
        for (const room of quark.matrix.getRooms()) {
            const c = quark.matrix.getState(
                room.roomId,
                "m.room.canonical_alias",
            );
            const all = [
                c?.alias,
                ...(Array.isArray(c?.alt_aliases) ? c.alt_aliases : []),
            ];
            for (const a of all)
                if (typeof a === "string") aliases.set(a, room.roomId);
        }
        return aliases;
    };

    return {
        reset() {
            direct = null;
            aliases = null;
            spaces = null;
        },
        roomIdForAlias: (alias) => aliasMap().get(alias) ?? null,
        room(roomId) {
            const s = quark.matrix.getRoomSummary(roomId);
            if (!s || s.isSpace) return null;
            return { name: s.name, avatarUrl: s.avatarUrl };
        },
        dmUserId(roomId) {
            direct ??= directRoomMap(quark.matrix.getAccountData("m.direct"));
            return direct.get(roomId) ?? null;
        },
        spacePath(roomId) {
            const { parents, names } = spaceGraph();
            return spacePathIds(roomId, (id) => parents.get(id)).map(
                (id) => names.get(id) ?? id,
            );
        },
        memberAvatar(roomId, userId) {
            const m = quark.matrix
                .getMembers(roomId)
                .find((x) => x.userId === userId);
            return m?.avatarUrl ?? null;
        },
    };
}

let pills: ReturnType<typeof installMessageLinkPills> | null = null;
let disposables: Disposable[] = [];

export const plugin: PluginModule = {
    onload(quark) {
        const lookups = createLookups(quark);
        disposables.push(quark.ui.addStyles(MESSAGE_LINK_PILL_CSS));
        pills = installMessageLinkPills(
            quark,
            (roomOrAlias) => resolvePillLabel(roomOrAlias, lookups),
            {
                viewMessage: t("messageLinkPill.viewMessage"),
                aria: t("messageLinkPill.viewQuotedMessage"),
                ariaIn: (room) => t("messageLinkPill.viewMessageIn", { room }),
            },
        );
        // Names, DM state and avatars arrive and change with sync.
        disposables.push(
            quark.events.on("room-update", () => {
                lookups.reset();
                pills?.refresh();
            }),
        );
    },
    onunload() {
        pills?.dispose();
        pills = null;
        for (const d of disposables) d.dispose();
        disposables = [];
    },
};
