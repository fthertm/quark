<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { t } from "$lib/i18n";
    import { interfaceState } from "$lib/stores/interface.svelte";
    import { roomsState } from "$lib/stores/rooms.svelte";
    import { getRoom, mxcToHttp } from "$lib/matrix/client";
    import {
        getStarredMessages,
        initStarredMessages,
        unstarMessage,
    } from "$lib/stores/starredMessages.svelte";
    import { openModal, clearModalIfOwner } from "$lib/stores/interface.svelte";
    import { showToast } from "$lib/stores/toasts.svelte";
    import { untrack } from "svelte";

    const token = openModal("starred-messages", () => {
        mounted = false;
    });

    let mounted = $state(false);
    let selectedMsg: { eventId: string; roomId: string } | null = null;

    onMount(async () => {
        mounted = true;
        await initStarredMessages();
    });

    onDestroy(() => {
        clearModalIfOwner(token);
    });

    const starred = $derived(getStarredMessages());

    function roomName(roomId: string): string {
        const room = getRoom(roomId);
        return room?.name ?? roomId;
    }

    function roomAvatar(roomId: string): string | undefined {
        const room = getRoom(roomId);
        const mxc = room?.getMxcAvatarUrl();
        if (!mxc) return undefined;
        const http = mxcToHttp(mxc);
        return http ?? undefined;
    }

    function senderName(roomId: string, eventId: string): string {
        // We don't have sender info in StarredMessage, show room name
        return roomName(roomId);
    }

    function formatTime(ts: number): string {
        const date = new Date(ts);
        return date.toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    async function handleUnstar(eventId: string, roomId: string) {
        await unstarMessage(eventId);
        showToast("Unstarred", { tone: "accent" });
    }

    function goToMessage(eventId: string, roomId: string) {
        // Switch to the room and scroll to message
        roomsState.activeRoomId = roomId;
        // TODO: scroll to message when room loads
        if (token) clearModalIfOwner(token);
    }

    function handleKeyDown(e: KeyboardEvent) {
        if (e.key === "Escape" && token) {
            clearModalIfOwner(token);
        }
    }
</script>

{#if token}
    <div
        class="fixed inset-0 z-50 flex"
        role="dialog"
        aria-modal="true"
        aria-label={t("starredMessages.title")}
        tabindex={0}
        onkeydown={handleKeyDown}
        use:untrack
    >
        <!-- Backdrop -->
        <button
            type="button"
            class="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onclick={() => token && clearModalIfOwner(token)}
            aria-label={t("common.close")}
        >
        </button>

        <!-- Panel -->
        <div
            class="absolute right-0 top-0 bottom-0 w-full max-w-md bg-quark-backgroundSecondary border-l border-quark-divider flex flex-col"
        >
            <!-- Header -->
            <div
                class="flex items-center justify-between p-4 border-b border-quark-divider"
            >
                <h2 class="text-lg font-semibold text-quark-textPrimary">
                    {t("starredMessages.title")}
                </h2>
                <button
                    class="p-2 rounded hover:bg-quark-messageHover text-quark-textMuted hover:text-quark-textPrimary transition-colors"
                    onclick={() => token && clearModalIfOwner(token)}
                    aria-label={t("common.close")}
                >
                    <svg
                        class="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>
            </div>

            <!-- Content -->
            <div class="flex-1 overflow-y-auto">
                {#if starred.length === 0}
                    <div
                        class="flex flex-col items-center justify-center h-full p-8 text-center"
                    >
                        <svg
                            class="w-16 h-16 text-quark-textMuted mb-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="1.5"
                                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                            />
                        </svg>
                        <p class="text-quark-textSecondary text-lg">
                            {t("starredMessages.empty")}
                        </p>
                        <p class="text-quark-textMuted text-sm mt-1">
                            {t("starredMessages.emptyDesc")}
                        </p>
                    </div>
                {:else}
                    <div class="divide-y divide-quark-divider">
                        {#each starred as msg (msg.eventId)}
                            <div
                                class="w-full p-3 hover:bg-quark-messageHover cursor-pointer transition-colors"
                                role="button"
                                tabindex={0}
                                onclick={() =>
                                    goToMessage(msg.eventId, msg.roomId)}
                                onkeydown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        goToMessage(msg.eventId, msg.roomId);
                                    }
                                }}
                            >
                                <div class="flex items-start gap-3">
                                    <div
                                        class="relative flex-shrink-0 w-10 h-10 rounded-full bg-quark-accent/10 flex items-center justify-center overflow-hidden"
                                    >
                                        {#if roomAvatar(msg.roomId)}
                                            <img
                                                src={roomAvatar(msg.roomId)}
                                                alt=""
                                                class="w-full h-full object-cover"
                                            />
                                        {:else}
                                            <span
                                                class="text-quark-accent font-bold text-lg"
                                                >{senderName(
                                                    msg.roomId,
                                                    msg.eventId,
                                                )
                                                    .charAt(0)
                                                    .toUpperCase()}</span
                                            >
                                        {/if}
                                    </div>
                                    <div class="flex-1 min-w-0">
                                        <div
                                            class="flex items-center justify-between"
                                        >
                                            <p
                                                class="text-sm font-medium text-quark-textPrimary truncate"
                                            >
                                                {senderName(
                                                    msg.roomId,
                                                    msg.eventId,
                                                )}
                                            </p>
                                            <button
                                                type="button"
                                                class="p-1.5 rounded hover:bg-quark-danger/10 text-quark-textMuted hover:text-quark-danger transition-colors flex-shrink-0 ml-2"
                                                onclick={(e) => {
                                                    e.stopPropagation();
                                                    handleUnstar(
                                                        msg.eventId,
                                                        msg.roomId,
                                                    );
                                                }}
                                                aria-label={t(
                                                    "starredMessages.unstar",
                                                )}
                                                title={t(
                                                    "starredMessages.unstar",
                                                )}
                                            >
                                                <svg
                                                    class="w-4 h-4"
                                                    fill="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                        <p
                                            class="text-xs text-quark-textMuted mt-0.5 truncate"
                                        >
                                            {roomName(msg.roomId)} · {formatTime(
                                                msg.starredAt,
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        {/each}
                    </div>
                {/if}
            </div>
        </div>
    </div>
{/if}

<style>
    /* Scrollbar styling for webkit */
    ::-webkit-scrollbar {
        width: 6px;
    }
    ::-webkit-scrollbar-track {
        background: transparent;
    }
    ::-webkit-scrollbar-thumb {
        background: rgb(var(--quark-divider-rgb) / 0.5);
        border-radius: 3px;
    }
</style>
