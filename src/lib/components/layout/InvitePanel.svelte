<script lang="ts">
    import { t } from "$lib/i18n";
    import UserPicker from "$lib/components/ui/UserPicker.svelte";
    import { Check, X } from "lucide-svelte";
    import { inviteUser, getRoomMemberIds, getRoom } from "$lib/matrix/client";
    import { matrixErrorMessage } from "$lib/utils/knock";
    import { isInviteBlockedError } from "$lib/utils/inviteBlocking";
    import { showErrorToast } from "$lib/stores/toasts.svelte";

    let { roomId, onClose }: { roomId: string; onClose?: () => void } =
        $props();

    const room = $derived(getRoom(roomId));
    const isSpace = $derived(room?.isSpaceRoom() ?? false);
    // Effectively a snapshot: roomId is the only reactive dependency and it is
    // stable for the dialog's life, so membership changes over sync don't reshuffle it.
    const excludeUserIds = $derived(getRoomMemberIds(roomId));

    let selected = $state<string[]>([]);
    let inviting = $state(false);
    let outcomes = $state<{ userId: string; ok: boolean; error?: string }[]>(
        [],
    );

    async function doInvite() {
        if (!selected.length || inviting) return;
        inviting = true;
        const done: { userId: string; ok: boolean; error?: string }[] = [];
        for (const userId of selected) {
            try {
                await inviteUser(roomId, userId);
                done.push({ userId, ok: true });
            } catch (e) {
                if (isInviteBlockedError(e)) {
                    const message = t("inviteBlocking.userNotAccepting", {
                        user: userId,
                    });
                    showErrorToast(message);
                    done.push({ userId, ok: false, error: message });
                    continue;
                }
                done.push({
                    userId,
                    ok: false,
                    error: matrixErrorMessage(
                        e,
                        t("invitePanel.couldNotSendTheInvite"),
                    ),
                });
            }
        }
        outcomes = done;
        // Keep only the ones that failed, so the user can retry them.
        selected = done.filter((d) => !d.ok).map((d) => d.userId);
        inviting = false;
    }
</script>

<div class="space-y-3">
    <p class="text-sm text-quark-textSecondary">
        {t("invitePanel.invitePeopleTo")}
        <span class="text-quark-textPrimary font-medium"
            >{room?.name ??
                (isSpace
                    ? t("invitePanel.thisSpace")
                    : t("invitePanel.thisRoom"))}</span
        >.
    </p>

    <UserPicker mode="multi" bind:selected {excludeUserIds} autofocus />

    {#if outcomes.length}
        <ul class="space-y-1 text-sm">
            {#each outcomes as o (o.userId)}
                <li class="flex items-center gap-2">
                    <span
                        role="img"
                        aria-label={o.ok
                            ? t("invitePanel.invited")
                            : t("invitePanel.failed")}
                        class="flex items-center {o.ok
                            ? 'text-quark-textPositive'
                            : 'text-quark-danger'}"
                    >
                        {#if o.ok}<Check size={14} />{:else}<X size={14} />{/if}
                    </span>
                    <span class="text-quark-textSecondary truncate"
                        >{o.userId}</span
                    >
                    {#if !o.ok && o.error}
                        <span class="text-quark-textMuted truncate"
                            >- {o.error}</span
                        >
                    {/if}
                </li>
            {/each}
        </ul>
    {/if}

    <div class="flex justify-end gap-2">
        {#if onClose}
            <button
                onclick={onClose}
                class="px-4 py-2 text-sm text-quark-textSecondary hover:text-quark-textPrimary transition-colors"
                >{t("common.close")}</button
            >
        {/if}
        <button
            onclick={doInvite}
            disabled={!selected.length || inviting}
            class="px-4 py-2 bg-quark-accent hover:bg-quark-accentHover text-white rounded font-medium text-sm transition-colors disabled:opacity-50"
            >{inviting
                ? t("invitePanel.inviting")
                : selected.length > 1
                  ? t("invitePanel.invite2", { length: selected.length })
                  : t("invitePanel.invite")}</button
        >
    </div>
</div>
