<script lang="ts">
    import { t } from "$lib/i18n";
    import OptionSelector from "$lib/components/ui/OptionSelector.svelte";
    import ToggleSwitch from "$lib/components/ui/ToggleSwitch.svelte";
    import {
        DEFAULT_PUSH_RULES,
        setAccountNotificationsDisabled,
        getClient,
        isAccountNotificationsDisabled,
        getDefaultPushRuleLevel,
        publishActiveSession,
        setDefaultPushRuleLevel,
        getKeywordRules,
        addKeywordRule,
        setKeywordRuleBehavior,
        setKeywordRuleEnabled,
        deleteKeywordRule,
        type PushRuleLevel,
        type KeywordBehavior,
        type KeywordRuleView,
    } from "$lib/matrix/client";
    import { PushRuleKind } from "matrix-js-sdk";
    import {
        GRACE_OPTIONS,
        MAX_CUSTOM_GRACE_MINUTES,
        MIN_CUSTOM_GRACE_MS,
        graceMsToMinutesInput,
        isPresetGraceMs,
        normalizeGraceMs,
        parseCustomGraceMinutes,
    } from "$lib/utils/activeSession";
    import { validateKeyword } from "$lib/utils/keywordRules";
    import { changeDoNotDisturb } from "$lib/stores/presence.svelte";
    import { showErrorToast } from "$lib/stores/toasts.svelte";
    import {
        setActiveSessionGraceMs,
        setDesktopAlertMode,
        setDeviceNotifications,
        settingsState,
    } from "$lib/stores/settings.svelte";
    import {
        canFlashTaskbar,
        type DesktopAlertMode,
    } from "$lib/utils/desktopAlert";
    import {
        initWebPush,
        requestWebPushPermission,
        teardownWebPush,
    } from "$lib/webPush";
    import {
        checkNativeNotificationPermission,
        pushDebug,
        requestNativeNotificationPermission,
        unregisterPush,
        initPush,
    } from "$lib/push";
    import { Capacitor } from "@capacitor/core";
    import { onMount } from "svelte";

    // Android posts every notification from the native push service, so the
    // in-app pop-up setting does nothing there, and its OS permission comes
    // from the native plugin (the WebView has no Notification API).
    const nativeApp = Capacitor.isNativePlatform();

    const initialPermission = nativeApp ? "granted" : currentPermission();
    let permission = $state<NotificationPermission | "unsupported">(
        initialPermission,
    );
    let permissionLoading = $state(false);

    if (nativeApp)
        void checkNativeNotificationPermission().then((p) => (permission = p));

    // ── Permission row (native only) ─────────────────────────────────────────
    async function requestPermission() {
        permissionLoading = true;
        if (nativeApp) {
            permission = await requestNativeNotificationPermission(getClient());
            permissionLoading = false;
            return;
        }
        permission = await requestWebPushPermission().catch(currentPermission);
        if (permission === "granted") {
            const client = getClient();
            if (client) await initWebPush(client).catch(() => {});
        }
        permission = currentPermission();
        permissionLoading = false;
    }

    function currentPermission(): NotificationPermission | "unsupported" {
        return typeof Notification === "undefined"
            ? "unsupported"
            : Notification.permission;
    }

    let soundEnabled = $state(
        localStorage.getItem("notifSoundEnabled") !== "false",
    );

    function setSoundEnabled(enabled: boolean) {
        soundEnabled = enabled;
        localStorage.setItem("notifSoundEnabled", String(enabled));
    }

    // ── Desktop alerts (non-Android) ─────────────────────────────────────────
    const taskbarFlash = canFlashTaskbar();

    const alertModeOptions: ReadonlyArray<{
        value: DesktopAlertMode;
        label: string;
        title: string;
    }> = [
        {
            value: "loud",
            label: t("notificationSettings.loudOnly"),
            title: t("notificationSettings.onlyNotificationsThatMakeASound"),
        },
        {
            value: "all",
            label: t("notificationSettings.silentAndLoud"),
            title: t("notificationSettings.everyNotificationLoudOrSilent"),
        },
        {
            value: "none",
            label: t("notificationSettings.none"),
            title: t("notificationSettings.neverAlertOnThisDevice"),
        },
    ];

    // ── Active session grace (all platforms) ─────────────────────────────────
    let graceSaveError = $state(false);
    let graceSavePending = $state(false);

    async function publishGrace(grace: number) {
        graceSaveError = false;
        graceSavePending = true;
        try {
            if (!(await publishActiveSession(grace))) graceSaveError = true;
        } catch {
            graceSaveError = true;
        } finally {
            graceSavePending = false;
        }
    }

    async function pickActiveSessionGrace(raw: string) {
        const grace = normalizeGraceMs(Number(raw));
        setActiveSessionGraceMs(grace);
        await publishGrace(grace);
    }

    const CUSTOM_OPTION = "custom";

    let graceIsCustom = $state(
        !isPresetGraceMs(settingsState.activeSessionGraceMs),
    );
    let customMinutes = $state(
        isPresetGraceMs(settingsState.activeSessionGraceMs)
            ? ""
            : graceMsToMinutesInput(settingsState.activeSessionGraceMs),
    );
    let customError = $state("");

    function onGraceSelect(raw: string) {
        customError = "";
        if (raw !== CUSTOM_OPTION) {
            graceIsCustom = false;
            void pickActiveSessionGrace(raw);
            return;
        }
        graceIsCustom = true;
    }

    function onCustomMinutesBlur() {
        const m = parseCustomGraceMinutes(customMinutes);
        if (!m.ok) {
            customError = m.error;
            return;
        }
        customError = "";
        void pickActiveSessionGrace(String(m.ms));
    }

    // ── Push rules / keywords (all platforms) ────────────────────────────────
    let defaultRuleLevel = $state<PushRuleLevel>("loud");
    let defaultRuleSaving = $state(false);

    let keywords = $state<KeywordRuleView[]>([]);
    let keywordsLoading = $state(false);
    let newKeyword = $state("");
    let newKeywordError = $state("");

    async function loadPushSettings() {
        const client = getClient();
        if (!client) return;
        defaultRuleLevel = getDefaultPushRuleLevel(".m.rule.message");
        keywordsLoading = true;
        keywords = getKeywordRules();
        keywordsLoading = false;
    }

    async function saveDefaultRule(level: PushRuleLevel) {
        defaultRuleSaving = true;
        try {
            await setDefaultPushRuleLevel(
                ".m.rule.message",
                PushRuleKind.ContentSpecific,
                level,
            );
            defaultRuleLevel = level;
        } catch (e) {
            showErrorToast(
                t("notificationSettings.couldNotSaveNotificationSetting"),
            );
        } finally {
            defaultRuleSaving = false;
        }
    }

    function validateAndAddKeyword() {
        const kw = newKeyword.trim();
        const existing = keywords.map((k) => k.pattern);
        const v = validateKeyword(kw, existing);
        if (!v.ok) {
            newKeywordError = v.error;
            return;
        }
        newKeywordError = "";
        newKeyword = "";
        void addKeyword(v.pattern);
    }

    async function addKeyword(pattern: string) {
        try {
            await addKeywordRule(pattern, "highlight_sound");
            keywords = getKeywordRules();
        } catch (e) {
            showErrorToast(
                t("notificationSettings.couldNotSaveNotificationSetting"),
            );
        }
    }

    async function toggleKeywordEnabled(ruleId: string, enabled: boolean) {
        try {
            await setKeywordRuleEnabled(ruleId, enabled);
            keywords = getKeywordRules();
        } catch {
            showErrorToast(
                t("notificationSettings.couldNotSaveNotificationSetting"),
            );
        }
    }

    async function changeKeywordBehavior(
        ruleId: string,
        behavior: KeywordBehavior,
    ) {
        try {
            await setKeywordRuleBehavior(ruleId, behavior);
            keywords = getKeywordRules();
        } catch {
            showErrorToast(
                t("notificationSettings.couldNotSaveNotificationSetting"),
            );
        }
    }

    async function removeKeyword(ruleId: string) {
        try {
            await deleteKeywordRule(ruleId);
            keywords = getKeywordRules();
        } catch {
            showErrorToast(
                t("notificationSettings.couldNotSaveNotificationSetting"),
            );
        }
    }

    // ── Do Not Disturb (all platforms) ───────────────────────────────────────
    let dndEnabled = $state(settingsState.doNotDisturb);

    async function toggleDnd(enabled: boolean) {
        dndEnabled = enabled;
        try {
            await changeDoNotDisturb(enabled);
        } catch {
            dndEnabled = !enabled;
            showErrorToast(
                t("notificationSettings.couldNotSaveNotificationSetting"),
            );
        }
    }

    // Initial load
    onMount(() => {
        loadPushSettings();
    });
</script>

<!-- Permission row (native Android only) -->
{#if nativeApp}
    <section data-setting-anchor="notif-permission">
        <p
            class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
        >
            {t("notificationSettings.permission")}
        </p>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("notificationSettings.notificationPermission")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("notificationSettings.requiredForPush")}
                </p>
            </div>
            <div class="flex items-center gap-2">
                <span
                    class="px-2 py-1 text-xs rounded bg-quark-inputBg text-quark-textPrimary border border-quark-border"
                >
                    {permission === "granted"
                        ? t("notificationSettings.granted")
                        : permission === "denied"
                          ? t("notificationSettings.denied")
                          : t("notificationSettings.notGranted")}
                </span>
                {#if permission !== "granted"}
                    <button
                        onclick={requestPermission}
                        disabled={permissionLoading}
                        class="px-3 py-1.5 rounded text-sm font-semibold bg-quark-accent hover:bg-quark-accentHover text-white transition-colors disabled:opacity-50"
                    >
                        {permissionLoading
                            ? t("notificationSettings.requesting")
                            : t("notificationSettings.grantPermission")}
                    </button>
                {/if}
            </div>
        </div>
    </section>
{/if}

<!-- Push service status (Android only - FCM) -->
{#if nativeApp}
    <section data-setting-anchor="notif-push-status">
        <p
            class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
        >
            {t("notificationSettings.pushService")}
        </p>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("notificationSettings.pushServiceLabel")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("notificationSettings.pushServiceDescription")}
                </p>
            </div>
            <span
                class="px-2 py-1 text-xs rounded bg-quark-inputBg text-quark-textPrimary border border-quark-border"
            >
                {pushDebug.pushEnabled
                    ? pushDebug.pusherRegistered
                        ? t("notificationSettings.pushServiceActiveFcm")
                        : t("notificationSettings.pushServiceActiveNone")
                    : t("notificationSettings.pushServiceNoGateway")}
            </span>
        </div>
        {#if pushDebug.lastError}
            <p class="text-xs text-quark-danger mt-2" aria-live="polite">
                {pushDebug.lastError}
            </p>
        {/if}
        {#if pushDebug.gatewayWarning}
            <p class="text-xs text-quark-warning mt-1" aria-live="polite">
                {pushDebug.gatewayWarning}
            </p>
        {/if}
    </section>
{/if}

<!-- Web Push (PWA / web only) -->
{#if !nativeApp}
    <section data-setting-anchor="notif-webpush">
        <p
            class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
        >
            {t("notificationSettings.webPush")}
        </p>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("notificationSettings.webPushLabel")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("notificationSettings.webPushDescription")}
                </p>
            </div>
            <div class="flex items-center gap-2">
                <span
                    class="px-2 py-1 text-xs rounded bg-quark-inputBg text-quark-textPrimary border border-quark-border"
                >
                    {permission === "granted"
                        ? t("notificationSettings.granted")
                        : permission === "denied"
                          ? t("notificationSettings.denied")
                          : t("notificationSettings.notGranted")}
                </span>
                {#if permission !== "granted"}
                    <button
                        onclick={requestPermission}
                        disabled={permissionLoading}
                        class="px-3 py-1.5 rounded text-sm font-semibold bg-quark-accent hover:bg-quark-accentHover text-white transition-colors disabled:opacity-50"
                    >
                        {permissionLoading
                            ? t("notificationSettings.requesting")
                            : t("notificationSettings.enableWebPush")}
                    </button>
                {:else}
                    <button
                        onclick={async () => {
                            const client = getClient();
                            if (client) await teardownWebPush(client);
                            permission = currentPermission();
                        }}
                        class="px-3 py-1.5 rounded text-sm font-semibold bg-quark-hover text-quark-textPrimary transition-colors"
                    >
                        {t("notificationSettings.disableWebPush")}
                    </button>
                {/if}
            </div>
        </div>
    </section>
{/if}

<!-- Sound -->
<section data-setting-anchor="notif-sound">
    <p
        class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
    >
        {t("notificationSettings.sound")}
    </p>
    <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
        <div class="flex-1 min-w-0">
            <p class="text-sm text-quark-textPrimary">
                {t("notificationSettings.notificationSound")}
            </p>
            <p class="text-xs text-quark-textMuted">
                {t("notificationSettings.playASoundForLoudNotifications")}
            </p>
        </div>
        <ToggleSwitch
            checked={soundEnabled}
            onChange={setSoundEnabled}
            label={t("notificationSettings.notificationSound")}
        />
    </div>
</section>

<!-- Desktop alerts (non-Android) -->
{#if !nativeApp}
    <section data-setting-anchor="notif-desktop">
        <p
            class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
        >
            {taskbarFlash
                ? t("notificationSettings.desktopAlerts")
                : t("notificationSettings.popUps")}
        </p>
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {taskbarFlash
                        ? t("notificationSettings.popUpAndTaskbarFlash")
                        : t("notificationSettings.popUpNotifications")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {taskbarFlash
                        ? t(
                              "notificationSettings.whichNotificationsShowASystemPop",
                          )
                        : t(
                              "notificationSettings.whichNotificationsShowASystemPopUp",
                          )}
                </p>
            </div>
            <OptionSelector
                value={settingsState.desktopAlertMode}
                options={alertModeOptions}
                onChange={setDesktopAlertMode}
                ariaLabel={taskbarFlash
                    ? t("notificationSettings.desktopAlerts")
                    : t("notificationSettings.popUps")}
            />
        </div>
    </section>
{/if}

<!-- Active session grace (all platforms) -->
<section data-setting-anchor="notif-devices">
    <p
        class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
    >
        {t("notificationSettings.multipleDevices")}
    </p>
    <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
        <div class="flex-1 min-w-0">
            <p class="text-sm text-quark-textPrimary">
                {t("notificationSettings.quietOnMyOtherDevices")}
            </p>
            <p class="text-xs text-quark-textMuted">
                {t("notificationSettings.whileYouReActivelyUsingOne")}
            </p>
        </div>
        <select
            class={`
                px-3 py-2 rounded bg-quark-inputBg text-quark-textPrimary border border-quark-border text-sm
                ${graceSavePending ? "opacity-50" : ""}
                ${graceSaveError ? "border-quark-danger" : ""}
            `}
            value={graceIsCustom
                ? CUSTOM_OPTION
                : String(settingsState.activeSessionGraceMs)}
            onchange={(e) => onGraceSelect(e.currentTarget.value)}
            aria-label={t("notificationSettings.quietOnMyOtherDevices")}
            disabled={graceSavePending}
        >
            {#each GRACE_OPTIONS as opt (opt.value)}
                <option value={String(opt.value)}>{opt.label}</option>
            {/each}
            <option value={CUSTOM_OPTION}>
                {t("notificationSettings.customMinutes")}
            </option>
        </select>
    </div>

    {#if graceIsCustom}
        <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
            <div class="flex-1 min-w-0">
                <p class="text-sm text-quark-textPrimary">
                    {t("notificationSettings.customGraceLabel")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("notificationSettings.customGraceHint", {
                        max: MAX_CUSTOM_GRACE_MINUTES,
                    })}
                </p>
            </div>
            <input
                type="number"
                min={1}
                max={MAX_CUSTOM_GRACE_MINUTES}
                step={1}
                class="w-24 px-3 py-2 rounded bg-quark-inputBg text-quark-textPrimary border border-quark-border text-sm text-center
                    {customError ? 'border-quark-danger' : ''}"
                bind:value={customMinutes}
                onblur={onCustomMinutesBlur}
                aria-label={t("notificationSettings.customGraceLabel")}
            />
            <span class="text-sm text-quark-textMuted">min</span>
            {#if customError}
                <p class="text-xs text-quark-danger ml-3">{customError}</p>
            {/if}
        </div>
    {/if}
</section>

<!-- Default push rule (all platforms) -->
<section data-setting-anchor="notif-default-rule">
    <p
        class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
    >
        {t("notificationSettings.defaultBehavior")}
    </p>
    <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
        <div class="flex-1 min-w-0">
            <p class="text-sm text-quark-textPrimary">
                {t("notificationSettings.defaultRuleLabel")}
            </p>
            <p class="text-xs text-quark-textMuted">
                {t("notificationSettings.defaultRuleDescription")}
            </p>
        </div>
        <select
            class="px-3 py-2 rounded bg-quark-inputBg text-quark-textPrimary border border-quark-border text-sm"
            value={defaultRuleLevel}
            onchange={(e) =>
                saveDefaultRule(e.currentTarget.value as PushRuleLevel)}
            disabled={defaultRuleSaving}
            aria-label={t("notificationSettings.defaultRuleLabel")}
        >
            <option value="all">{t("notificationSettings.ruleAll")}</option>
            <option value="mentions"
                >{t("notificationSettings.ruleMentions")}</option
            >
            <option value="none">{t("notificationSettings.ruleNone")}</option>
        </select>
    </div>
</section>

<!-- Keywords (all platforms) -->
<section data-setting-anchor="notif-keywords">
    <p
        class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
    >
        {t("notificationSettings.keywords")}
    </p>
    <div class="py-2 border-b border-quark-divider space-y-3">
        <div class="flex gap-2">
            <input
                type="text"
                class="flex-1 px-3 py-2 rounded bg-quark-inputBg text-quark-textPrimary border border-quark-border text-sm
                    {newKeywordError ? 'border-quark-danger' : ''}"
                placeholder={t("notificationSettings.keywordPlaceholder")}
                bind:value={newKeyword}
                onkeydown={(e) => e.key === "Enter" && validateAndAddKeyword()}
                aria-label={t("notificationSettings.keywordPlaceholder")}
            />
            <button
                onclick={validateAndAddKeyword}
                class="px-3 py-2 rounded text-sm font-semibold bg-quark-accent hover:bg-quark-accentHover text-white transition-colors"
            >
                {t("notificationSettings.addKeyword")}
            </button>
        </div>
        {#if newKeywordError}
            <p class="text-xs text-quark-danger">{newKeywordError}</p>
        {/if}

        {#if keywordsLoading}
            <div class="flex justify-center py-4 text-quark-textMuted">
                {t("notificationSettings.loadingKeywords")}
            </div>
        {:else if keywords.length === 0}
            <p class="text-xs text-quark-textMuted text-center py-2">
                {t("notificationSettings.noKeywords")}
            </p>
        {:else}
            {#each keywords as kw (kw.ruleId)}
                <div
                    class="flex items-center gap-3 py-2 border-t border-quark-divider"
                >
                    <div class="flex-1 min-w-0">
                        <p
                            class="text-sm text-quark-textPrimary font-mono truncate"
                        >
                            {kw.pattern}
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <ToggleSwitch
                            checked={kw.enabled}
                            onChange={(enabled) =>
                                toggleKeywordEnabled(kw.ruleId, enabled)}
                            label={t("notificationSettings.keywordEnabled")}
                        />
                        <select
                            class="px-2 py-1 rounded bg-quark-inputBg text-quark-textPrimary border border-quark-border text-xs"
                            value={kw.behavior}
                            onchange={(e) =>
                                changeKeywordBehavior(
                                    kw.ruleId,
                                    e.currentTarget.value as KeywordBehavior,
                                )}
                            aria-label={t(
                                "notificationSettings.keywordBehavior",
                            )}
                        >
                            <option value="notify"
                                >{t(
                                    "notificationSettings.behaviorNotify",
                                )}</option
                            >
                            <option value="highlight"
                                >{t(
                                    "notificationSettings.behaviorHighlight",
                                )}</option
                            >
                            <option value="highlight_sound"
                                >{t(
                                    "notificationSettings.highlightSound",
                                )}</option
                            >
                            <option value="mute"
                                >{t(
                                    "notificationSettings.behaviorMute",
                                )}</option
                            >
                        </select>
                        <button
                            onclick={() => removeKeyword(kw.ruleId)}
                            class="p-1.5 rounded hover:bg-quark-hover text-quark-textMuted transition-colors"
                            aria-label={t("notificationSettings.removeKeyword")}
                        >
                            <svg
                                class="w-4 h-4"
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
                </div>
            {/each}
        {/if}
    </div>
</section>

<!-- Do Not Disturb (all platforms) -->
<section data-setting-anchor="notif-dnd">
    <p
        class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
    >
        {t("notificationSettings.doNotDisturb")}
    </p>
    <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
        <div class="flex-1 min-w-0">
            <p class="text-sm text-quark-textPrimary">
                {t("notificationSettings.dndLabel")}
            </p>
            <p class="text-xs text-quark-textMuted">
                {t("notificationSettings.dndDescription")}
            </p>
        </div>
        <ToggleSwitch
            checked={dndEnabled}
            onChange={toggleDnd}
            label={t("notificationSettings.dndLabel")}
        />
    </div>
</section>

<!-- Account notifications toggle (all platforms) -->
<section data-setting-anchor="notif-account">
    <p
        class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-2"
    >
        {t("notificationSettings.accountNotifications")}
    </p>
    <div class="flex items-center gap-3 py-2 border-b border-quark-divider">
        <div class="flex-1 min-w-0">
            <p class="text-sm text-quark-textPrimary">
                {t("notificationSettings.accountNotificationsLabel")}
            </p>
            <p class="text-xs text-quark-textMuted">
                {t("notificationSettings.accountNotificationsDescription")}
            </p>
        </div>
        <ToggleSwitch
            checked={!isAccountNotificationsDisabled()}
            onChange={(enabled) => setAccountNotificationsDisabled(!enabled)}
            label={t("notificationSettings.accountNotificationsLabel")}
        />
    </div>
</section>
