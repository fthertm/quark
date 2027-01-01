<script lang="ts">
    import { auth } from "$lib/stores/auth.svelte";
    import { t } from "$lib/i18n";
    import { untrack } from "svelte";
    import type { Room, RoomMember } from "matrix-js-sdk";
    import Avatar from "$lib/components/ui/Avatar.svelte";
    import SkeletonRows from "$lib/components/ui/SkeletonRows.svelte";
    import {
        ChevronDown,
        MessageSquare,
        Phone,
        UserMinus,
        UserX,
        Search,
    } from "lucide-svelte";
    import {
        getOwnUserId,
        getRoomMembers,
        getUserPowerLevel,
        getUserPresence,
        hasImmutableCreatorPower,
        isLargeRoom,
        loadRoomMembersForView,
        mxcToHttp,
        memberDisplayName,
        onRoomMembersChanged,
        recentSenderIds,
        roleHolderIds,
        canInviteToRoom,
        getRoomPowerLevels,
        getMyPowerLevel,
        leaveRoom,
        banUser,
        kickUser,
    } from "$lib/matrix/client";
    import { interfaceState } from "$lib/stores/interface.svelte";
    import { openProfileCard } from "$lib/stores/profileCard.svelte";
    import { presenceFor } from "$lib/stores/presence.svelte";
    import {
        cachedNameColourFor,
        getCachedProfile,
        requestProfile,
    } from "$lib/stores/profileFields.svelte";
    import {
        presenceDot,
        presenceDotClass,
        presenceLabel,
        normalizePresence,
    } from "$lib/utils/presence";
    import { parseProfilePresence } from "$lib/utils/profilePresence";
    import { PROFILE_FIELDS, readField } from "$lib/utils/extendedProfile";
    import { parseRpcField } from "$lib/utils/richPresence";
    import {
        activityRank,
        pickLargeRoomMembers,
    } from "$lib/utils/largeRoomMembers";
    import { pluginRegistry } from "$lib/stores/plugins.svelte";
    import { collectMemberDecorations } from "$lib/plugins/pluginMembers";
    import PowerLevelTagBadge from "$lib/components/ui/PowerLevelTagBadge.svelte";
    import {
        acquirePowerLevelTags,
        effectiveRoomTags,
    } from "$lib/stores/powerLevelTags.svelte";
    import {
        sortedTagLevels,
        tagForPowerLevel,
        type PowerLevelTag,
    } from "$lib/utils/powerLevelTags";

    interface Props {
        room: Room;
        /** False while the list is mounted but off screen (the closed mobile
         *  drawer). The order only changes while nobody is looking at it. */
        visible?: boolean;
    }

    let { room, visible = true }: Props = $props();
    let memberTick = $state(0);
    // Bumped every 30 s so the activity ordering follows presence changes
    // without subscribing to every member's presence. While the list is on
    // screen the ranks it already shows are kept (see frozenRanks), so rows
    // do not jump about under the reader; the dots still recolour.
    let activityTick = $state(0);
    const ACTIVITY_REFRESH_MS = 30_000;
    const PROFILE_MAX_AGE_MS = 5 * 60_000;

    // Row geometry for the windowed list (px).
    const HEADER_H = 24;
    const MEMBER_H = 40;
    const GROUP_GAP = 8;
    const PAD_Y = 8;
    // Rows rendered beyond the visible viewport on each side.
    const OVERSCAN = 400;

    // Search/filter state
    let filterQuery = $state("");
    // Collapsible sections state (persisted per room)
    let collapsedSections = $state(new Set<string>());

    // MessageArea keeps this component mounted across room switches and only
    // swaps `room`, so the load, the subscription and the scroll position all
    // follow it rather than running once on mount.
    $effect(() => {
        const r = room;
        let live = true;
        loadRoomMembersForView(r)
            .then(() => {
                if (live) memberTick++;
            })
            .catch(() => {});
        untrack(() => {
            if (scroller) scroller.scrollTop = 0;
            scrollTop = 0;
        });
        // Member and power-level changes arrive through onRoomMembersChanged
        // (it bumps memberTick), not through the sync-wide rooms tick.
        const off = onRoomMembersChanged(r, () => memberTick++);
        // Power level tag edits are ordinary state events, so they arrive
        // through the tags subscription instead.
        const releaseTags = acquirePowerLevelTags(r.roomId);
        return () => {
            live = false;
            off();
            releaseTags();
        };
    });

    // Refresh the activity ordering on a timer (see activityTick), pausing
    // while the window is hidden and catching up once it becomes visible again.
    $effect(() => {
        let timer: ReturnType<typeof setInterval> | null = null;
        const start = () => {
            if (timer === null) {
                timer = setInterval(() => {
                    if (!document.hidden) activityTick++;
                }, ACTIVITY_REFRESH_MS);
            }
        };
        const stop = () => {
            if (timer !== null) {
                clearInterval(timer);
                timer = null;
            }
        };
        const onVisibility = () => {
            if (document.hidden) {
                stop();
            } else {
                // Back from a hidden window: nobody saw the list meanwhile.
                rankedVisible = false;
                activityTick++;
                start();
            }
        };
        if (!document.hidden) start();
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            stop();
            document.removeEventListener("visibilitychange", onVisibility);
        };
    });

    // Presence as a row sees it, read without subscribing: the server's value,
    // or the one a client published in the profile when the server has none.
    // Mirrors presenceFor, minus the watcher and the fetches.
    function presenceStateOf(userId: string) {
        const raw = getUserPresence(userId);
        const server = raw ? normalizePresence(raw.presence) : null;
        if (server !== null && server !== "offline") return server;
        const published = parseProfilePresence(
            getCachedProfile(userId),
            Date.now(),
        );
        return published ? published.state : server;
    }

    function hasRichPresence(userId: string): boolean {
        const entries = parseRpcField(
            readField(getCachedProfile(userId), PROFILE_FIELDS.rpc),
            Date.now(),
        );
        return entries.length > 0;
    }

    // Get custom status text from profile (MSC4544)
    function getCustomStatus(userId: string): string | null {
        const status = readField(
            getCachedProfile(userId),
            PROFILE_FIELDS.status,
        );
        return typeof status === "string" && status.trim()
            ? status.trim()
            : null;
    }

    // Get activity from MSC4544 (listening to, playing, etc.)
    function getActivity(
        userId: string,
    ): { type: string; name: string } | null {
        const entries = parseRpcField(
            readField(getCachedProfile(userId), PROFILE_FIELDS.rpc),
            Date.now(),
        );
        for (const entry of entries) {
            if (entry.kind === "activity") {
                // The entry already has the activity data directly
                return { type: "activity", name: entry.name };
            }
        }
        return null;
    }

    // Activity ranks the list is ordered by. Kept from run to run while the
    // list stays on screen, so a member whose presence changes keeps their row;
    // read afresh when it is shown again, for another room, or after the
    // window was hidden. A member seen for the first time is ranked on arrival.
    // Plain (non-reactive) bookkeeping, written only from `roster`.
    let frozenRanks = new Map<string, number>();
    let rankedVisible = false;
    let rankedRoom: Room | null = null;

    // The roster to show, plus the activity rank of each member. Large rooms
    // only load part of the roster, so they show the active members;
    // everything else shows the full joined list.
    const roster = $derived.by(() => {
        void memberTick;
        void activityTick;
        const shown = visible;
        if (!shown || !rankedVisible || rankedRoom !== room)
            frozenRanks = new Map();
        rankedVisible = shown;
        rankedRoom = room;
        // Live SDK Room objects mutate in place, so this is re-read whenever
        // memberTick bumps (kicks/bans/joins from other sessions included).
        // Ranks are read untracked: the profile cache is reactive, and every
        // profile landing would otherwise re-sort the whole list. activityTick
        // picks up changes instead.
        const rankCache = frozenRanks;
        const rank = (userId: string): number => {
            let value = rankCache.get(userId);
            if (value === undefined) {
                value = untrack(() =>
                    activityRank(
                        presenceStateOf(userId),
                        hasRichPresence(userId),
                    ),
                );
                rankCache.set(userId, value);
            }
            return value;
        };
        const all = getRoomMembers(room);
        const large = isLargeRoom(room);
        if (!large) return { members: all, rank, large };
        const roleHolders = new Set(roleHolderIds(room));
        const picked = pickLargeRoomMembers({
            members: all,
            isRoleHolder: (userId) =>
                roleHolders.has(userId) ||
                hasImmutableCreatorPower(room, userId),
            rank,
            recentSenders: new Set(recentSenderIds(room)),
            selfId: getOwnUserId(),
        });
        return { members: picked, rank, large };
    });

    const members = $derived(roster.members);
    // Filtered members based on search query
    const filteredMembers = $derived.by(() => {
        if (!filterQuery.trim()) return members;
        const q = filterQuery.trim().toLowerCase();
        return members.filter(
            (m) =>
                m.name.toLowerCase().includes(q) ||
                m.userId.toLowerCase().includes(q),
        );
    });
    // A room always has at least its viewer, so an empty roster means the
    // members haven't arrived yet.
    const rosterLoading = $derived(members.length === 0);

    // One pass and a shared collator: a big room's three filters (each looking
    // up every member's power level) plus three localeCompare sorts were tens
    // of ms per run.
    const collator = new Intl.Collator();
    // Members are bucketed by the tag that applies to their power level, one
    // bucket per defined tag level (highest first). Creators sit above all
    // tags. Members below every tag land in the untitled bucket.
    const groups = $derived.by(() => {
        const info = effectiveRoomTags(room.roomId);
        const levels = sortedTagLevels(info.tags);
        const creators: RoomMember[] = [];
        const byLevel = new Map<number, RoomMember[]>();
        for (const level of levels) byLevel.set(level, []);
        const untitled: RoomMember[] = [];
        for (const m of filteredMembers) {
            // Immutable creators sit above admins even though their written
            // level is lifted to 100 for gate purposes.
            if (hasImmutableCreatorPower(room, m.userId)) {
                creators.push(m);
                continue;
            }
            const resolved = tagForPowerLevel(
                info.tags,
                getUserPowerLevel(room, m.userId),
            );
            if (resolved) byLevel.get(resolved.level)?.push(m);
            else untitled.push(m);
        }
        // Activity first (rich presence, online, busy, away, offline), then name.
        const { rank } = roster;
        const byName = (a: RoomMember, b: RoomMember) =>
            rank(a.userId) - rank(b.userId) || collator.compare(a.name, b.name);
        creators.sort(byName);
        untitled.sort(byName);
        const tagged = levels.map((level) => {
            const list = byLevel.get(level) ?? [];
            list.sort(byName);
            return { level, tag: info.tags[level], members: list };
        });
        return {
            creators,
            tagged,
            untitled,
            lowestLevel: levels.length > 0 ? levels[levels.length - 1] : null,
        };
    });

    function getAvatarSrc(member: RoomMember): string | null {
        const mxc = member.getMxcAvatarUrl();
        return mxcToHttp(mxc);
    }

    // Presence dot class + tooltip for one member. Called from the row
    // template, so only rendered (visible) rows ask presenceFor, which keeps
    // each dot recoloring when that user's m.presence arrives. An unknown
    // presence (e.g. the server has it disabled) renders as offline.
    function presenceOf(userId: string): { dotClass: string; label: string } {
        const p = presenceFor(userId);
        const state = p?.state ?? "offline";
        return {
            dotClass: presenceDotClass(presenceDot(state)),
            label: p?.statusMsg
                ? `${presenceLabel(state)} - ${p.statusMsg}`
                : presenceLabel(state),
        };
    }

    // Plugin badges / second lines (quark.members.decorate), computed lazily for
    // visible rows only. The cache is dropped whenever the registry tick, the
    // member tick or the room changes, so scrolling back does not recompute.
    type Decoration = ReturnType<typeof collectMemberDecorations>;
    const decoCache = new Map<string, Decoration>();
    let decoCacheKey = "";
    function decorationsOf(userId: string): Decoration {
        const key = `${pluginRegistry.tick}|${memberTick}|${room.roomId}`;
        if (key !== decoCacheKey) {
            decoCache.clear();
            decoCacheKey = key;
        }
        const cached = decoCache.get(userId);
        if (cached !== undefined) return cached;
        const decorators = pluginRegistry.memberDecorators.map((e) => e.value);
        if (decorators.length === 0) return null;
        const result = collectMemberDecorations(decorators, {
            roomId: room.roomId,
            userId,
        });
        decoCache.set(userId, result);
        return result;
    }

    type Row =
        | {
              kind: "header";
              key: string;
              label: string;
              top: number;
              height: number;
              collapsible: boolean;
              collapsed: boolean;
          }
        | {
              kind: "member";
              key: string;
              member: RoomMember;
              roleLabel: string | null;
              roleTag: PowerLevelTag | null;
              muted: boolean;
              top: number;
              height: number;
          };

    // Flat, sorted row list: header then members for each non-empty group.
    const rows = $derived.by((): Row[] => {
        const { creators, tagged, untitled, lowestLevel } = groups;
        const sections: {
            key: string;
            label: string;
            members: RoomMember[];
            roleLabel: string | null;
            roleTag: PowerLevelTag | null;
            muted: boolean;
            collapsible: boolean;
        }[] = [];
        if (creators.length > 0)
            sections.push({
                key: "creators",
                label: t("memberList.creators", { length: creators.length }),
                members: creators,
                roleLabel: t("roomSettings.creatorLabel"),
                roleTag: null,
                muted: false,
                collapsible: true,
            });
        for (const { level, tag, members: list } of tagged) {
            if (list.length === 0) continue;
            // The lowest tag is the baseline: its rows stay unlabelled and
            // muted, as regular members were before tags.
            const isLowest = level === lowestLevel;
            sections.push({
                key: `tag:${level}`,
                label: t("memberList.roleSection", {
                    name: tag.name,
                    length: list.length,
                }),
                members: list,
                roleLabel: null,
                roleTag: isLowest ? null : tag,
                muted: isLowest && level <= 0,
                collapsible: true,
            });
        }
        if (untitled.length > 0)
            sections.push({
                key: "untitled",
                label: t("memberList.members", { length: untitled.length }),
                members: untitled,
                roleLabel: null,
                roleTag: null,
                muted: true,
                collapsible: true,
            });

        const out: Row[] = [];
        let top = PAD_Y;
        sections.forEach((s, i) => {
            if (i > 0) top += GROUP_GAP;
            const isCollapsed = s.collapsible && collapsedSections.has(s.key);
            out.push({
                kind: "header",
                key: `h:${s.key}`,
                label: s.label,
                top,
                height: HEADER_H,
                collapsible: s.collapsible,
                collapsed: isCollapsed,
            });
            top += HEADER_H;
            if (!isCollapsed) {
                for (const m of s.members) {
                    out.push({
                        kind: "member",
                        key: `m:${m.userId}`,
                        member: m,
                        roleLabel: s.roleLabel,
                        roleTag: s.roleTag,
                        muted: s.muted,
                        top,
                        height: MEMBER_H,
                    });
                    top += MEMBER_H;
                }
            }
        });
        return out;
    });

    const totalHeight = $derived.by(() => {
        const last = rows[rows.length - 1];
        const end = last ? last.top + last.height : PAD_Y;
        return end + PAD_Y;
    });

    // Scroll window. scroller is the overflow container; scrollTop and its
    // clientHeight are kept in state so the visible slice follows scrolling.
    let scroller = $state<HTMLDivElement | undefined>(undefined);
    let scrollTop = $state(0);
    let viewportHeight = $state(0);

    $effect(() => {
        const el = scroller;
        if (!el) return;
        scrollTop = el.scrollTop;
        viewportHeight = el.clientHeight;
        const ro = new ResizeObserver(() => {
            viewportHeight = el.clientHeight;
        });
        ro.observe(el);
        return () => ro.disconnect();
    });

    // Index of the first row whose top is above `y` (last row with top <= y),
    // found by binary search since rows are sorted by top.
    function rowIndexAtOrBefore(y: number): number {
        let lo = 0;
        let hi = rows.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (rows[mid].top <= y) lo = mid + 1;
            else hi = mid;
        }
        return Math.max(0, lo - 1);
    }

    const visibleRows = $derived.by(() => {
        const from = scrollTop - OVERSCAN;
        const to = scrollTop + viewportHeight + OVERSCAN;
        const out: Row[] = [];
        if (rows.length === 0) return out;
        for (let i = rowIndexAtOrBefore(from); i < rows.length; i++) {
            const row = rows[i];
            if (row.top >= to) break;
            out.push(row);
        }
        return out;
    });

    // Rich presence (MSC4544) is only known from profiles some view has
    // loaded, so rows on screen ask for theirs. It goes stale in minutes, hence
    // the max age. Idempotent: requestProfile skips users that are fresh, in
    // flight or queued. Untracked so the fetches can't re-enter this effect.
    $effect(() => {
        const ids = visibleRows.flatMap((row) =>
            row.kind === "member" ? [row.member.userId] : [],
        );
        untrack(() => {
            for (const id of ids) requestProfile(id, PROFILE_MAX_AGE_MS);
        });
    });
</script>

{#snippet memberRow(
    member: RoomMember,
    roleLabel: string | null,
    roleTag: PowerLevelTag | null,
    muted: boolean,
)}
    {@const presence = presenceOf(member.userId)}
    {@const deco = decorationsOf(member.userId)}
    {@const nameColour = cachedNameColourFor(member.userId)}
    {@const customStatus = getCustomStatus(member.userId)}
    {@const activity = getActivity(member.userId)}
    {@const secondLine = [roleLabel, deco?.subtitle]
        .filter(Boolean)
        .join(" · ")}
    {@const isSelf = member.userId === auth.userId}
    {@const canModerate =
        !isSelf &&
        (() => {
            const pl = getRoomPowerLevels(room);
            const myLevel = getMyPowerLevel(room);
            const kickLevel = pl.kick ?? 50;
            const banLevel = pl.ban ?? 50;
            const targetLevel = getUserPowerLevel(room, member.userId);
            return myLevel >= kickLevel && myLevel > targetLevel;
        })()}
    {@const showActions = !isSelf && canInviteToRoom(room.roomId)}
    <div
        onclick={(e) => {
            const target = e.target as HTMLElement;
            if (!target.closest("[data-action]"))
                openProfileCard(member.userId, e.currentTarget);
        }}
        onkeydown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                const target = e.target as HTMLElement;
                if (!target.closest("[data-action]"))
                    openProfileCard(member.userId, e.currentTarget);
            }
        }}
        data-user-id={member.userId}
        title={deco?.tooltip ?? undefined}
        style="height: {MEMBER_H}px"
        class="w-[calc(100%-1rem)] text-start flex items-center gap-2 px-2 mx-2 rounded overflow-hidden hover:bg-quark-messageHover transition-colors cursor-pointer group"
        role="button"
        tabindex="0"
    >
        <div class="relative flex-shrink-0">
            <Avatar
                src={getAvatarSrc(member)}
                name={member.name}
                id={member.userId}
                size={32}
            />
            <div
                title={presence.label}
                class="absolute bottom-0 end-0 w-2.5 h-2.5 {presence.dotClass} rounded-full border-2 border-quark-backgroundSecondary"
            ></div>
        </div>
        <div class="min-w-0 flex-1">
            <p class="flex items-center gap-1 min-w-0 text-sm leading-5">
                <span
                    style:color={nameColour}
                    class="font-medium truncate group-hover:text-quark-textPrimary transition-colors {muted
                        ? 'text-quark-textMuted'
                        : 'text-quark-textPrimary'} {muted && nameColour
                        ? 'opacity-60 group-hover:opacity-100'
                        : ''} {isSelf ? '' : 'streamer-hide'}"
                >
                    {memberDisplayName(member)}
                </span>
                {#each deco?.badges ?? [] as badge, i (i)}
                    <span
                        class="flex-shrink-0 px-1 rounded bg-quark-backgroundTertiary text-[10px] font-semibold uppercase text-quark-textMuted"
                        >{badge}</span
                    >
                {/each}
            </p>
            {#if customStatus}
                <p
                    class="text-xs leading-4 text-quark-textMuted truncate italic"
                >
                    "{customStatus}"
                </p>
            {/if}
            {#if activity}
                <p
                    class="text-xs leading-4 text-quark-accent truncate flex items-center gap-1"
                >
                    <span class="text-[10px]"
                        >{activity.type === "listening"
                            ? "♪"
                            : activity.type === "playing"
                              ? "▶"
                              : "●"}</span
                    >
                    <span>{activity.name}</span>
                </p>
            {/if}
            {#if roleTag}
                <p
                    class="text-xs leading-4 text-quark-textMuted truncate flex items-center gap-1 min-w-0"
                >
                    <PowerLevelTagBadge tag={roleTag} />
                    {#if deco?.subtitle}
                        <span class="text-quark-textMuted"
                            >· {deco.subtitle}</span
                        >
                    {/if}
                </p>
            {:else if secondLine}
                <p class="text-xs leading-4 text-quark-textMuted truncate">
                    {secondLine}
                </p>
            {/if}
        </div>
        <div
            class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
        >
            {#if showActions}
                <button
                    data-action="dm"
                    onclick={(e) => {
                        e.stopPropagation();
                        // Create DM logic would go here
                    }}
                    class="p-1.5 rounded hover:bg-quark-backgroundTertiary text-quark-textMuted hover:text-quark-textPrimary transition-colors"
                    aria-label={t("memberList.dm")}
                    title={t("memberList.dm")}
                >
                    <MessageSquare class="w-3.5 h-3.5" />
                </button>
                <button
                    data-action="call"
                    onclick={(e) => {
                        e.stopPropagation();
                        // Start call logic would go here
                    }}
                    class="p-1.5 rounded hover:bg-quark-backgroundTertiary text-quark-textMuted hover:text-quark-textPrimary transition-colors"
                    aria-label={t("memberList.call")}
                    title={t("memberList.call")}
                >
                    <Phone class="w-3.5 h-3.5" />
                </button>
            {/if}
            {#if canModerate}
                <button
                    data-action="kick"
                    onclick={(e) => {
                        e.stopPropagation();
                        kickUser(room.roomId, member.userId).catch(
                            console.error,
                        );
                    }}
                    class="p-1.5 rounded hover:bg-quark-danger/10 text-quark-textMuted hover:text-quark-danger transition-colors"
                    aria-label={t("memberList.kick")}
                    title={t("memberList.kick")}
                >
                    <UserMinus class="w-3.5 h-3.5" />
                </button>
                <button
                    data-action="ban"
                    onclick={(e) => {
                        e.stopPropagation();
                        banUser(room.roomId, member.userId).catch(
                            console.error,
                        );
                    }}
                    class="p-1.5 rounded hover:bg-quark-danger/10 text-quark-textMuted hover:text-quark-danger transition-colors"
                    aria-label={t("memberList.ban")}
                    title={t("memberList.ban")}
                >
                    <UserX class="w-3.5 h-3.5" />
                </button>
            {/if}
        </div>
    </div>
{/snippet}

<div
    data-quark-region="member-list"
    class="{interfaceState.isMobile
        ? ''
        : 'w-72'} h-full bg-quark-backgroundSecondary flex flex-col flex-shrink-0 overflow-hidden border-l border-quark-divider"
>
    <div
        class="min-h-[3rem] py-2 px-4 flex flex-col justify-center border-b border-quark-divider flex-shrink-0"
    >
        <h3
            class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide"
        >
            {#if rosterLoading}
                <span aria-hidden="true" class="block animate-pulse zam-sk-blur"
                    ><span class="block h-3 w-20 rounded quark-sk"></span></span
                >
            {:else}
                {t("memberList.members", {
                    length: roster.large
                        ? room.getJoinedMemberCount()
                        : members.length,
                })}
            {/if}
        </h3>
        {#if roster.large}
            <p class="text-xs leading-4 text-quark-textMuted">
                {t("memberList.activeOnly")}
            </p>
        {/if}
    </div>

    <div
        bind:this={scroller}
        onscroll={(e) => (scrollTop = e.currentTarget.scrollTop)}
        class="flex-1 overflow-y-auto"
    >
        {#if rosterLoading}
            <SkeletonRows variant="member" count={8} />
        {/if}
        <div class="relative" style="height: {totalHeight}px">
            {#each visibleRows as row (row.key)}
                <div
                    class="absolute left-0 right-0"
                    style="top: {row.top}px; height: {row.height}px"
                >
                    {#if row.kind === "header"}
                        <div
                            class="h-full px-4 flex items-center justify-between text-xs font-semibold text-quark-textMuted uppercase tracking-wide"
                        >
                            <span class="truncate">{row.label}</span>
                            {#if row.collapsible}
                                <button
                                    onclick={() => {
                                        if (collapsedSections.has(row.key)) {
                                            collapsedSections = new Set(
                                                [...collapsedSections].filter(
                                                    (k) => k !== row.key,
                                                ),
                                            );
                                        } else {
                                            collapsedSections = new Set([
                                                ...collapsedSections,
                                                row.key,
                                            ]);
                                        }
                                    }}
                                    class="p-1 rounded hover:bg-quark-backgroundTertiary text-quark-textMuted hover:text-quark-textPrimary transition-colors"
                                    aria-label={row.collapsed
                                        ? t("memberList.expand")
                                        : t("memberList.collapse")}
                                    title={row.collapsed
                                        ? t("memberList.expand")
                                        : t("memberList.collapse")}
                                >
                                    {#if row.collapsed}
                                        <ChevronDown
                                            class="w-3.5 h-3.5 rotate-180"
                                        />
                                    {:else}
                                        <ChevronDown class="w-3.5 h-3.5" />
                                    {/if}
                                </button>
                            {/if}
                        </div>
                    {:else}
                        {@render memberRow(
                            row.member,
                            row.roleLabel,
                            row.roleTag,
                            row.muted,
                        )}
                    {/if}
                </div>
            {/each}
        </div>
    </div>
</div>
