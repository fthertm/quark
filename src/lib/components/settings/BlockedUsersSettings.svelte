<script lang="ts">
    import { t } from "$lib/i18n";
    import Avatar from "$lib/components/ui/Avatar.svelte";
    import {
        ignoredUsersState,
        unblockUser,
    } from "$lib/stores/ignoredUsers.svelte";

    let pending = $state<string | null>(null);
    let error = $state("");
    const userIds = $derived(
        [...ignoredUsersState.userIds].sort((a, b) => a.localeCompare(b)),
    );

    async function unblock(userId: string) {
        pending = userId;
        error = "";
        try {
            await unblockUser(userId);
        } catch (unblockError) {
            error =
                (unblockError as Error)?.message ??
                t("blockedUsersSettings.failed");
        } finally {
            pending = null;
        }
    }
</script>

<div class="space-y-4">
    <p class="text-xs text-quark-textMuted">
        {t("blockedUsersSettings.messagesFromBlockedUsersAreHidden")}
    </p>
    {#if error}<p class="text-sm text-quark-danger">{error}</p>{/if}
    {#if userIds.length === 0}
        <p class="text-sm text-quark-textMuted text-center py-8">
            {t("blockedUsersSettings.youHavenTBlockedAnyone")}
        </p>
    {:else}
        <div class="space-y-1">
            {#each userIds as userId (userId)}
                <div
                    class="flex items-center gap-3 p-2 rounded bg-quark-backgroundTertiary"
                >
                    <Avatar
                        src={null}
                        name={userId.replace(/^@/, "")}
                        id={userId}
                        size={28}
                    />
                    <p
                        class="flex-1 min-w-0 text-sm text-quark-textPrimary font-mono truncate"
                    >
                        {userId}
                    </p>
                    <button
                        onclick={() => unblock(userId)}
                        disabled={pending === userId}
                        class="px-2.5 py-1 rounded text-xs font-semibold bg-quark-backgroundSecondary hover:bg-quark-messageHover text-quark-textPrimary transition-colors disabled:opacity-50"
                        >{t("common.unblock")}</button
                    >
                </div>
            {/each}
        </div>
    {/if}
</div>
