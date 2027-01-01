<script lang="ts">
    import {
        MAX_QUICK_REACTIONS,
        RECENT_EMOJI_COUNT_OPTIONS,
    } from "$lib/utils/recentEmoji";
    const QUICK_REACTION_COUNT_OPTIONS = Array.from(
        { length: MAX_QUICK_REACTIONS + 1 },
        (_, n) => n,
    );
    import { t } from "$lib/i18n";
    import OptionSelector from "$lib/components/ui/OptionSelector.svelte";
    import ToggleSwitch from "$lib/components/ui/ToggleSwitch.svelte";
    import {
        setShowMatrixIds,
        setShowReadReceiptAvatars,
        setShowJoinEvents,
        setShowLeaveEvents,
        setHoldToOpenMessageMenu,
        setEnterKeySends,
        setRichTextComposer,
        setSpellCheckEnabled,
        setLinkPreviewsEnabled,
        setCompactEmbeds,
        setSendLinkPreviews,
        setPauseVideoOnScrollOff,
        setAutoplayGifVideos,
        setFaststartVideos,
        setProgressiveJpegs,
        setStripMetadata,
        setRandomizeFileNames,
        setGifsAsGifv,
        setHideRecentEmoji,
        setRecentEmojiCount,
        setQuickReactionCount,
        setLightboxFitToScreen,
        setReplyPingDefault,
        setGifDefaultTab,
        settingsState,
    } from "$lib/stores/settings.svelte";
    import {
        globalInviteAvatars,
        globalMediaPreviews,
        setGlobalInviteAvatars,
        setGlobalMediaPreviews,
    } from "$lib/stores/mediaPreview.svelte";
    import type {
        InviteAvatarsValue,
        MediaPreviewsValue,
    } from "$lib/utils/mediaPreviewConfig";
    import { type GifTab } from "$lib/utils/klipy";
    import { formatMediaSize } from "$lib/utils/roomMedia";
    import {
        favouritesState,
        setFavouritesEncrypted,
    } from "$lib/stores/favourites.svelte";
    import { privateModeState } from "$lib/matrix/privateAccountData.svelte";
    import { Loader2 } from "lucide-svelte";
    import { showErrorToast } from "$lib/stores/toasts.svelte";

    // Account-wide media previews (m.media_preview_config). Rooms can override
    // this in their settings; invites always follow this value.
    const mediaPreviewOptions: Array<{
        value: MediaPreviewsValue;
        label: string;
    }> = [
        { value: "on", label: t("messagesMediaSettings.mediaPreviewsAlways") },
        {
            value: "private",
            label: t("messagesMediaSettings.mediaPreviewsPrivate"),
        },
        { value: "off", label: t("messagesMediaSettings.mediaPreviewsNever") },
    ];
    const inviteAvatarsOn = $derived(globalInviteAvatars() === "on");
    const onMediaPreviewChange = (value: MediaPreviewsValue) =>
        void setGlobalMediaPreviews(value);
    const onInviteAvatarsChange = (on: boolean) =>
        void setGlobalInviteAvatars((on ? "on" : "off") as InviteAvatarsValue);

    const gifTabOptions: Array<{ value: GifTab; label: string }> = [
        { value: "gifs", label: "GIFs" },
        { value: "favourites", label: t("messagesMediaSettings.favourites") },
    ];

    let customBankLoaded = $state(false);

    // Encrypted favourites are account state, shown live from the server. Turning
    // them off is two-step: the list becomes readable by the homeserver again.
    let confirmingEncryptionOff = $state(false);
    const encryptedOn = $derived(privateModeState.mode === "encrypted");
    const encryptionBusy = $derived(
        privateModeState.switching || privateModeState.mode === "unknown",
    );
    async function setEncryption(enable: boolean) {
        confirmingEncryptionOff = false;
        await setFavouritesEncrypted(enable);
    }
    function onEncryptionToggle(checked: boolean) {
        if (checked) void setEncryption(true);
        else confirmingEncryptionOff = true;
    }
</script>

<div class="space-y-6">
    <section data-setting-anchor="cust-messages">
        <p
            class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-3"
        >
            {t("messagesMediaSettings.messages")}
        </p>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.showMatrixIds")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.showFullMatrixIdsLikeUser")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.showMatrixIds}
                onChange={setShowMatrixIds}
                label={t("messagesMediaSettings.showMatrixIds")}
            />
        </div>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.readReceiptAvatars")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.showWhoHasReadEachMessage")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.showReadReceiptAvatars}
                onChange={setShowReadReceiptAvatars}
                label={t("messagesMediaSettings.readReceiptAvatars")}
            />
        </div>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.showJoinEvents")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.showJoinEventsDesc")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.showJoinEvents}
                onChange={setShowJoinEvents}
                label={t("messagesMediaSettings.showJoinEvents")}
            />
        </div>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.showLeaveEvents")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.showLeaveEventsDesc")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.showLeaveEvents}
                onChange={setShowLeaveEvents}
                label={t("messagesMediaSettings.showLeaveEvents")}
            />
        </div>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.pingOnReply")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.pingOnReplyDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.replyPingDefault}
                onChange={setReplyPingDefault}
                label={t("messagesMediaSettings.pingOnReply")}
            />
        </div>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.holdToOpenMessageMenu")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.onTouchDevicesOpenAMessage")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.holdToOpenMessageMenu}
                onChange={setHoldToOpenMessageMenu}
                label={t("messagesMediaSettings.holdToOpenMessageMenu")}
            />
        </div>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.enterKeySends")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.enterKeySendsDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.enterKeySends}
                onChange={setEnterKeySends}
                label={t("messagesMediaSettings.enterKeySends")}
            />
        </div>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.richTextComposer")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.richTextComposerDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.richTextComposer}
                onChange={setRichTextComposer}
                label={t("messagesMediaSettings.richTextComposer")}
            />
        </div>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.checkSpelling")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.underlineMisspelledWordsAnd")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.spellCheckEnabled}
                onChange={setSpellCheckEnabled}
                label={t("messagesMediaSettings.checkSpelling")}
            />
        </div>
        <div
            class="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between"
        >
            <div class="flex-1 min-w-0">
                <span class="text-sm text-quark-textPrimary"
                    >{t("messagesMediaSettings.linkPreviews")}</span
                >
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.whenOffNoLinkPreviewIs")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.linkPreviewsEnabled}
                onChange={setLinkPreviewsEnabled}
                label={t("messagesMediaSettings.linkPreviews")}
            />
        </div>
        <div
            class="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between"
        >
            <div class="flex-1 min-w-0">
                <span class="text-sm text-quark-textPrimary"
                    >{t("messagesMediaSettings.compactEmbeds")}</span
                >
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.compactEmbedsDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.compactEmbeds}
                onChange={setCompactEmbeds}
                label={t("messagesMediaSettings.compactEmbeds")}
            />
        </div>
        <div
            class="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between"
        >
            <div class="flex-1 min-w-0">
                <span class="text-sm text-quark-textPrimary"
                    >{t("messagesMediaSettings.sendLinkPreviews")}</span
                >
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.sendLinkPreviewsDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.sendLinkPreviews}
                onChange={setSendLinkPreviews}
                label={t("messagesMediaSettings.sendLinkPreviews")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.pauseVideosOffScreen")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.pauseAPlayingVideoWhenIt")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.pauseVideoOnScrollOff}
                onChange={setPauseVideoOnScrollOff}
                label={t("messagesMediaSettings.pauseVideosOffScreen")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.autoplayGifVideos")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.autoplayGifVideosDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.autoplayGifVideos}
                onChange={setAutoplayGifVideos}
                label={t("messagesMediaSettings.autoplayGifVideos")}
            />
        </div>
        <div
            class="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between"
        >
            <div class="flex-1 min-w-0">
                <span class="text-sm text-quark-textPrimary"
                    >{t("messagesMediaSettings.mediaPreviews")}</span
                >
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.mediaPreviewsDescription")}
                </p>
            </div>
            <OptionSelector
                value={globalMediaPreviews()}
                options={mediaPreviewOptions}
                onChange={onMediaPreviewChange}
                ariaLabel={t("messagesMediaSettings.mediaPreviews")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.inviteAvatars")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.inviteAvatarsDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={inviteAvatarsOn}
                onChange={onInviteAvatarsChange}
                label={t("messagesMediaSettings.inviteAvatars")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.fitImagesToScreen")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.fitImagesToScreenDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.lightboxFitToScreen}
                onChange={setLightboxFitToScreen}
                label={t("messagesMediaSettings.fitImagesToScreen")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.sendVideosThatStreamFaster")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.rearrangeMp4VideosYouSend")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.faststartVideos}
                onChange={setFaststartVideos}
                label={t("messagesMediaSettings.sendVideosThatStreamFaster")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.sendPhotosThatAppearSooner")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.rewriteJpegPhotosYouSend")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.progressiveJpegs}
                onChange={setProgressiveJpegs}
                label={t("messagesMediaSettings.sendPhotosThatAppearSooner")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.removeLocationAndMetadata")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.stripMetadataDescription")}
                </p>
                <p class="mt-1 text-xs font-semibold text-quark-danger">
                    {t("messagesMediaSettings.stripMetadataWarning")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.stripMetadata}
                onChange={setStripMetadata}
                label={t("messagesMediaSettings.removeLocationAndMetadata")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.randomizeFileNames")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.randomizeFileNamesDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.randomizeFileNames}
                onChange={setRandomizeFileNames}
                label={t("messagesMediaSettings.randomizeFileNames")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.sendGifsAsGifv")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.sendGifsAsGifvDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.gifsAsGifv}
                onChange={setGifsAsGifv}
                label={t("messagesMediaSettings.sendGifsAsGifv")}
            />
        </div>
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.hideRecentEmoji")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.hideRecentEmojiDescription")}
                </p>
            </div>
            <ToggleSwitch
                checked={settingsState.hideRecentEmoji}
                onChange={setHideRecentEmoji}
                label={t("messagesMediaSettings.hideRecentEmoji")}
            />
        </div>
        {#if !settingsState.hideRecentEmoji}
            <div class="flex items-center gap-3 py-2">
                <div class="flex-1 min-w-0">
                    <p class="text-sm text-quark-textPrimary">
                        {t("messagesMediaSettings.recentEmojiCount")}
                    </p>
                    <p class="text-xs text-quark-textMuted">
                        {t("messagesMediaSettings.recentEmojiCountDescription")}
                    </p>
                </div>
                <select
                    class="bg-quark-backgroundTertiary text-quark-textPrimary text-sm rounded px-2 py-1.5 border border-quark-divider focus:outline-none focus:ring-2 focus:ring-quark-accent"
                    value={settingsState.recentEmojiCount}
                    onchange={(e) =>
                        setRecentEmojiCount(Number(e.currentTarget.value))}
                    aria-label={t("messagesMediaSettings.recentEmojiCount")}
                >
                    {#each RECENT_EMOJI_COUNT_OPTIONS as n (n)}
                        <option value={n}>{n}</option>
                    {/each}
                </select>
            </div>
        {/if}
        <div class="flex items-center gap-3 py-2">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("messagesMediaSettings.quickReactions")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.quickReactionsDescription")}
                </p>
            </div>
            <select
                class="bg-quark-backgroundTertiary text-quark-textPrimary text-sm rounded px-2 py-1.5 border border-quark-divider focus:outline-none focus:ring-2 focus:ring-quark-accent"
                value={settingsState.quickReactionCount}
                onchange={(e) =>
                    setQuickReactionCount(Number(e.currentTarget.value))}
                aria-label={t("messagesMediaSettings.quickReactions")}
            >
                {#each QUICK_REACTION_COUNT_OPTIONS as n (n)}
                    <option value={n}
                        >{n === 0
                            ? t("messagesMediaSettings.quickReactionsOff")
                            : n}</option
                    >
                {/each}
            </select>
        </div>
    </section>

    <section data-setting-anchor="cust-gifs">
        <p
            class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-3"
        >
            {t("common.gifs")}
        </p>
        <div
            class="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between"
        >
            <div class="flex-1 min-w-0">
                <span class="text-sm text-quark-textPrimary"
                    >{t("messagesMediaSettings.defaultTab")}</span
                >
                <p class="text-xs text-quark-textMuted">
                    {t("messagesMediaSettings.whichTabTheGifPickerOpens")}
                </p>
            </div>
            <OptionSelector
                value={settingsState.gifDefaultTab}
                options={gifTabOptions}
                onChange={setGifDefaultTab}
                ariaLabel={t("messagesMediaSettings.defaultGifTab")}
            />
        </div>
        <div
            class="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between"
        >
            <div class="flex-1 min-w-0">
                <span class="text-sm text-quark-textPrimary"
                    >{t("privateData.toggleLabel")}</span
                >
                <p class="text-xs text-quark-textMuted">
                    {t("privateData.toggleHelp")}
                </p>
                {#if confirmingEncryptionOff}
                    <p class="text-xs text-quark-textPrimary mt-1" role="alert">
                        {t("privateData.offWarning")}
                    </p>
                {/if}
            </div>
            {#if confirmingEncryptionOff}
                <div class="flex items-center gap-2 shrink-0">
                    <button
                        type="button"
                        class="px-3 py-1.5 rounded bg-quark-backgroundSecondary text-sm text-quark-textPrimary hover:bg-quark-messageHover transition-colors"
                        onclick={() => (confirmingEncryptionOff = false)}
                        >{t("common.cancel")}</button
                    >
                    <button
                        type="button"
                        class="px-3 py-1.5 rounded bg-quark-backgroundSecondary text-sm text-quark-textPrimary hover:bg-quark-messageHover disabled:opacity-50 transition-colors"
                        onclick={() => setEncryption(false)}
                        disabled={encryptionBusy}
                        >{t("privateData.turnOff")}</button
                    >
                </div>
            {:else}
                <div class="flex items-center gap-2 shrink-0">
                    {#if encryptionBusy}
                        <Loader2
                            size={16}
                            class="animate-spin text-quark-accent"
                        />
                    {/if}
                    <div
                        class:opacity-50={encryptionBusy}
                        class:pointer-events-none={encryptionBusy}
                        aria-disabled={encryptionBusy}
                    >
                        <ToggleSwitch
                            checked={encryptedOn}
                            onChange={onEncryptionToggle}
                            label={t("privateData.toggleLabel")}
                        />
                    </div>
                </div>
            {/if}
        </div>
    </section>
</div>
