<script lang="ts">
    import { t } from "$lib/i18n";
    import { onMount } from "svelte";
    import {
        installedPlugins,
        pluginRegistry,
        pluginPrefs,
        pluginUpdates,
        pluginNeedsUpdate,
        markPluginError,
    } from "$lib/stores/plugins.svelte";
    import {
        enablePlugin,
        disablePlugin,
        uninstallPlugin,
        loadLocalFolder,
        reloadLocalPlugin,
        disableAllPlugins,
        pushPluginSync,
        getPullSummary,
        applyPull,
        setGlobalAutoUpdate,
        setPluginAutoUpdate,
    } from "$lib/plugins/pluginBoot";
    import { sortInstalledPlugins } from "$lib/plugins/repoList";
    import {
        settingsState,
        setActivePreset,
        deleteCustomPreset,
    } from "$lib/stores/settings.svelte";
    import { matrixErrorMessage } from "$lib/utils/knock";
    import { showErrorToast, showToast } from "$lib/stores/toasts.svelte";
    import {
        failedPullSubset,
        type PullSummary,
        type PluginSyncPayload,
    } from "$lib/plugins/pluginSync";
    import {
        filesFromDirectory,
        filesFromList,
    } from "$lib/plugins/localPlugin";
    import { canPickDirectory, pickDirectory } from "$lib/plugins/localHandles";
    import {
        canPickAndroidFolder,
        pickAndroidFolder,
    } from "$lib/plugins/androidFolder";
    import ToggleSwitch from "$lib/components/ui/ToggleSwitch.svelte";
    import {
        Settings,
        Trash2,
        RefreshCw,
        Power,
        TriangleAlert,
    } from "lucide-svelte";
    import PluginSettingsForm from "$lib/components/settings/PluginSettingsForm.svelte";
    import {
        interfaceState,
        openSubPage,
        clearSubPageIfOwner,
    } from "$lib/stores/interface.svelte";
    import { untrack } from "svelte";

    let { navSignal = 0 }: { navSignal?: number } = $props();

    // Installed list — reactively sorted, re-renders on tick
    const installedList = $derived(
        (void pluginRegistry.tick,
        sortInstalledPlugins(
            Object.values(installedPlugins).map((r) => ({
                id: r.manifest.id,
                name: r.manifest.name,
                version: r.manifest.version,
                author: r.manifest.author,
                source: r.source,
                enabled: r.enabled,
                error: r.error,
            })),
        )),
    );

    // Per-plugin busy state for enable/disable
    let busy = $state<Record<string, boolean>>({});

    // The plugin whose settings form is open in place (null = manager list).
    let settingsForPluginId = $state<string | null>(null);

    // Sync sub-view state
    let syncView = $state(false);
    let syncBusy = $state(false);
    let syncMessage = $state("");
    let syncError = $state("");
    let pullSummary = $state<PullSummary | null>(null);
    let pullPayload = $state<PluginSyncPayload | null>(null);
    let failedPullPayload = $state<PluginSyncPayload | null>(null);

    function openSync() {
        syncView = true;
        syncMessage = "";
        syncError = "";
        pullSummary = null;
        pullPayload = null;
        failedPullPayload = null;
    }
    function closeSync() {
        syncView = false;
        pullSummary = null;
        pullPayload = null;
        failedPullPayload = null;
    }

    // Reselecting the "Plugins" tab (or navigating to it) bumps `navSignal` in
    // AppSettings. Without a remount, re-assigning the already-active tab is a
    // no-op, so a plugin's settings form / the sync sub-view would stay open.
    // Snap back to the manager list whenever the signal changes. This reads ONLY
    // `navSignal`; its writes (settingsForPluginId, syncView, pull*) don't feed
    // back into navSignal, so it cannot self-retrigger. On the initial mount the
    // list is already showing, so the reset is a harmless no-op.
    $effect(() => {
        void navSignal;
        closeSettingsForm();
        closeSync();
    });

    async function doPush() {
        syncBusy = true;
        syncError = "";
        syncMessage = "";
        failedPullPayload = null;
        const res = await pushPluginSync();
        syncBusy = false;
        if (res.ok)
            syncMessage = t("pluginsSettings.pushedYourPluginSetToYour");
        else syncError = res.error ?? t("pluginsSettings.pushFailed");
    }

    async function doPullPreview() {
        syncBusy = true;
        syncError = "";
        syncMessage = "";
        pullSummary = null;
        pullPayload = null;
        failedPullPayload = null;
        const res = await getPullSummary();
        syncBusy = false;
        if (res.ok && res.summary && res.payload) {
            pullSummary = res.summary;
            pullPayload = res.payload;
        } else {
            syncError = res.error ?? t("pluginsSettings.pullFailed");
        }
    }

    async function runApplyPull(payload: PluginSyncPayload) {
        syncBusy = true;
        syncError = "";
        try {
            const { failed } = await applyPull(payload);
            pullSummary = null;
            pullPayload = null;
            syncMessage = t("pluginsSettings.appliedTheSyncedPluginSet");
            if (failed.length) {
                failedPullPayload = failedPullSubset(
                    payload,
                    failed.map((f) => f.id),
                );
                syncError = t("pluginsSettings.couldNotInstall", {
                    join: failed.map((f) => `${f.id} (${f.error})`).join(", "),
                });
            } else {
                failedPullPayload = null;
            }
        } finally {
            syncBusy = false;
        }
    }

    function doApplyPull() {
        if (pullPayload) void runApplyPull(pullPayload);
    }

    function retryFailedPull() {
        if (failedPullPayload) void runApplyPull(failedPullPayload);
    }

    // Global auto-update toggle
    async function toggleAutoUpdate(next: boolean) {
        setGlobalAutoUpdate(next);
    }

    // Per-plugin override select value: "default" | "on" | "off"
    function overrideValue(id: string): "default" | "on" | "off" {
        const v = pluginPrefs.perPlugin[id];
        return v === undefined ? "default" : v ? "on" : "off";
    }
    function setOverride(id: string, val: string) {
        setPluginAutoUpdate(id, val === "default" ? undefined : val === "on");
    }

    $effect(() => {
        if (!settingsForPluginId || interfaceState.isMobile) return;
        untrack(() => openSubPage(closeSettingsForm));
        return () => clearSubPageIfOwner(closeSettingsForm);
    });

    async function toggle(id: string, next: boolean) {
        busy[id] = true;
        try {
            if (next) {
                await enablePlugin(id);
            } else {
                await disablePlugin(id);
            }
        } finally {
            busy[id] = false;
        }
    }

    // Remove is irreversible, so the trash button only arms an inline
    // Cancel/Remove step (audit UX-10); the second click uninstalls.
    let removePending = $state<string | null>(null);
    let removeError = $state<Record<string, string>>({});
    async function remove(id: string) {
        removePending = null;
        busy[id] = true;
        delete removeError[id];
        try {
            await uninstallPlugin(id);
        } catch (err) {
            removeError[id] =
                err instanceof Error && err.message
                    ? t("pluginsSettings.couldnTRemovePlugin", {
                          message: err.message,
                      })
                    : t("pluginsSettings.couldnTRemovePlugin2");
        } finally {
            busy[id] = false;
        }
    }

    // Local-folder plugins (development)
    let localError = $state("");
    let localBusy = $state<string | null>(null); // plugin id, or "" while picking
    let folderInput: HTMLInputElement | undefined = $state();
    // The plugin a folder pick is for (a reload), or undefined for a new load.
    let pickFor: string | undefined;

    async function loadFolder(
        files: Map<string, Blob>,
        handle?: FileSystemDirectoryHandle,
        androidTree?: string,
    ) {
        const res = await loadLocalFolder(files, {
            handle,
            androidTree,
            expectedId: pickFor,
        });
        if (res.error) localError = res.error;
    }

    /** Ask for the plugin's folder (or a folder holding several). Where the browser can keep a handle to it,
     *  later reloads need no picking. */
    async function chooseFolder(forId?: string) {
        localError = "";
        pickFor = forId;
        if (canPickAndroidFolder()) {
            localBusy = forId ?? "";
            try {
                const picked = await pickAndroidFolder();
                if (picked)
                    await loadFolder(picked.files, undefined, picked.uri);
            } catch (e) {
                localError = (e as Error).message;
            } finally {
                localBusy = null;
            }
            return;
        }
        if (!canPickDirectory()) {
            folderInput?.click();
            return;
        }
        localBusy = forId ?? "";
        try {
            const handle = await pickDirectory();
            await loadFolder(await filesFromDirectory(handle), handle);
        } catch (e) {
            if ((e as Error).name !== "AbortError")
                localError = (e as Error).message;
        } finally {
            localBusy = null;
        }
    }

    async function onFolderInput(
        e: Event & { currentTarget: HTMLInputElement },
    ) {
        const input = e.currentTarget;
        const list = input.files;
        if (list?.length) {
            localBusy = pickFor ?? "";
            try {
                await loadFolder(filesFromList(list));
            } finally {
                localBusy = null;
            }
        }
        input.value = ""; // picking the same folder again must still fire
    }

    async function reloadLocal(id: string) {
        localError = "";
        localBusy = id;
        try {
            const res = await reloadLocalPlugin(id);
            if (res.needsPick) {
                localBusy = null;
                await chooseFolder(id);
            } else if (!res.ok) {
                localError = res.error ?? t("pluginsSettings.installFailed");
            }
        } finally {
            localBusy = null;
        }
    }

    async function disableAll() {
        await disableAllPlugins();
    }
</script>

{#if settingsForPluginId}
    <PluginSettingsForm
        pluginId={settingsForPluginId}
        onBack={closeSettingsForm}
    />
{:else if syncView}
    <div class="space-y-4">
        <button
            type="button"
            onclick={closeSync}
            class="text-sm text-quark-textMuted hover:text-quark-textPrimary"
        >
            {t("pluginsSettings.back")}
        </button>
        <p class="text-xs text-quark-textMuted">
            {t("pluginsSettings.syncYourEnabledPluginsSettingsTo")}
        </p>
        <div class="flex gap-2">
            <button
                type="button"
                onclick={doPush}
                disabled={syncBusy}
                class="flex-1 px-3 py-2 rounded text-sm font-semibold bg-quark-accent hover:bg-quark-accentHover text-white transition-colors disabled:opacity-50"
            >
                {t("pluginsSettings.pushToAccount")}
            </button>
            <button
                type="button"
                onclick={doPullPreview}
                disabled={syncBusy}
                class="flex-1 px-3 py-2 rounded text-sm font-semibold bg-quark-backgroundTertiary hover:bg-quark-messageHover text-quark-textPrimary transition-colors disabled:opacity-50"
            >
                {t("pluginsSettings.pullFromAccount")}
            </button>
        </div>
        {#if syncMessage}
            <p class="text-sm text-quark-textSecondary">{syncMessage}</p>
        {/if}
        {#if syncError}
            <div class="flex items-start gap-2" role="alert">
                <p class="text-sm text-quark-danger flex-1 min-w-0">
                    {syncError}
                </p>
                {#if failedPullPayload}
                    <button
                        type="button"
                        onclick={retryFailedPull}
                        disabled={syncBusy}
                        class="shrink-0 text-xs font-medium text-quark-accent hover:underline disabled:opacity-50"
                    >
                        {t("common.retry")}
                    </button>
                {/if}
            </div>
        {/if}
        {#if pullSummary}
            <div
                class="p-3 rounded bg-quark-backgroundTertiary space-y-2 text-sm"
            >
                <p class="font-semibold text-quark-textPrimary">
                    {t("pluginsSettings.thisPullWill")}
                </p>
                {#if pullSummary.toEnable.length}
                    <p class="text-quark-textSecondary">
                        {t("pluginsSettings.enable", {
                            join: pullSummary.toEnable.join(", "),
                        })}
                    </p>
                {/if}
                {#if pullSummary.toDisable.length}
                    <p class="text-quark-textSecondary">
                        {t("pluginsSettings.disable", {
                            join: pullSummary.toDisable.join(", "),
                        })}
                    </p>
                {/if}
                {#if pullSummary.settingsChanges.length}
                    <p class="text-quark-textSecondary">
                        {t("pluginsSettings.updateSettingsFor", {
                            join: pullSummary.settingsChanges.join(", "),
                        })}
                    </p>
                {/if}
                {#if pullSummary.autoUpdateChange !== null}
                    <p class="text-quark-textSecondary">
                        {t("pluginsSettings.setAutoUpdate", {
                            value: pullSummary.autoUpdateChange ? "on" : "off",
                        })}
                    </p>
                {/if}
                {#if pullSummary.autoUpdateOverrides.length}
                    <p class="text-quark-textSecondary">
                        {t("pluginsSettings.setPerPluginAutoUpdate", {
                            join: pullSummary.autoUpdateOverrides
                                .map((o) => `${o.id}=${o.value ? "on" : "off"}`)
                                .join(", "),
                        })}
                    </p>
                {/if}
                {#if pullSummary.notInstalledHere.length}
                    <p class="text-quark-textMuted text-xs">
                        {t("pluginsSettings.notInstalledOnThisDeviceInstall", {
                            join: pullSummary.notInstalledHere
                                .map((n) => n.id)
                                .join(", "),
                        })}
                    </p>
                {/if}
                {#if pullSummary.toEnable.length === 0 && pullSummary.toDisable.length === 0 && pullSummary.settingsChanges.length === 0 && pullSummary.autoUpdateChange === null && pullSummary.autoUpdateOverrides.length === 0}
                    <p class="text-quark-textSecondary">
                        {t("pluginsSettings.nothingToChangeAlreadyInSync")}
                    </p>
                {/if}
                <div class="flex gap-2 pt-1">
                    <button
                        type="button"
                        onclick={doApplyPull}
                        disabled={syncBusy}
                        class="px-3 py-1.5 rounded text-sm font-semibold bg-quark-accent hover:bg-quark-accentHover text-white transition-colors disabled:opacity-50"
                    >
                        {t("pluginsSettings.apply")}
                    </button>
                    <button
                        type="button"
                        onclick={() => {
                            pullSummary = null;
                            pullPayload = null;
                            failedPullPayload = null;
                        }}
                        class="px-3 py-1.5 rounded text-sm font-semibold bg-quark-backgroundTertiary hover:bg-quark-messageHover text-quark-textPrimary transition-colors"
                    >
                        {t("common.cancel")}
                    </button>
                </div>
            </div>
        {/if}
    </div>
{:else}
    <div class="space-y-6">
        <!-- Installed -->
        <section>
            <p
                class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-3"
            >
                {t("pluginsSettings.installed")}
            </p>
            {#if installedList.length === 0}
                <p class="text-sm text-quark-textMuted text-center py-8">
                    {t("pluginsSettings.noPluginsInstalled")}
                </p>
            {:else}
                <div class="space-y-2">
                    {#each installedList as p (p.id)}
                        {@const hasSettings =
                            (installedPlugins[p.id]?.manifest.settings
                                ?.length ?? 0) > 0}
                        <div
                            class="flex items-start gap-3 p-3 rounded bg-quark-backgroundTertiary"
                        >
                            <div class="flex-1 min-w-0">
                                <p
                                    class="text-sm font-medium text-quark-textPrimary"
                                >
                                    {p.name}
                                </p>
                                <p class="text-xs text-quark-textMuted">
                                    v{p.version} · {p.author}
                                    {#if p.source === "local"}
                                        · {t("pluginsSettings.localFolder")}
                                    {/if}
                                </p>
                                {#if p.error}
                                    <div
                                        class="flex items-center gap-1.5 mt-1"
                                        role="alert"
                                    >
                                        <TriangleAlert
                                            size={14}
                                            class="text-quark-danger flex-shrink-0"
                                        />
                                        <p
                                            class="text-xs text-quark-danger flex-1 min-w-0"
                                        >
                                            {p.error}
                                        </p>
                                    </div>
                                {/if}
                                {#if pluginUpdates.available[p.id] || pluginNeedsUpdate[p.id]}
                                    <div class="flex items-center gap-2 mt-1">
                                        {#if pluginNeedsUpdate[p.id]}
                                            <span
                                                class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-quark-danger/20 text-quark-danger"
                                            >
                                                {t(
                                                    "pluginsSettings.needsUpdate",
                                                )}
                                            </span>
                                        {:else if pluginUpdates.available[p.id]}
                                            <span
                                                class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-quark-accent/20 text-quark-accent"
                                            >
                                                {t(
                                                    "pluginsSettings.updateToV",
                                                    {
                                                        value: pluginUpdates
                                                            .available[p.id],
                                                    },
                                                )}
                                            </span>
                                        {/if}
                                        <button
                                            type="button"
                                            onclick={() => toggle(p.id, true)}
                                            disabled={busy[p.id]}
                                            class="text-xs text-quark-accent hover:underline disabled:opacity-50"
                                        >
                                            {t("pluginsSettings.enable")}
                                        </button>
                                    </div>
                                {/if}
                                {#if removeError[p.id]}
                                    <p
                                        class="text-xs text-quark-danger mt-1"
                                        role="alert"
                                    >
                                        {removeError[p.id]}
                                    </p>
                                {/if}
                            </div>
                            <div class="flex items-center gap-2 flex-shrink-0">
                                {#if hasSettings}
                                    <button
                                        type="button"
                                        onclick={() =>
                                            (settingsForPluginId = p.id)}
                                        title={t(
                                            "pluginsSettings.pluginSettings",
                                        )}
                                        class="p-1.5 rounded text-quark-textMuted hover:text-quark-textPrimary hover:bg-quark-messageHover transition-colors"
                                    >
                                        <Settings size={16} />
                                    </button>
                                {/if}
                                <ToggleSwitch
                                    checked={p.enabled}
                                    onChange={(next) => toggle(p.id, next)}
                                    label={t("pluginsSettings.enable2", {
                                        name: p.name,
                                    })}
                                    title={busy[p.id]
                                        ? t("pluginsSettings.working")
                                        : undefined}
                                />
                                {#if p.source === "local"}
                                    <button
                                        type="button"
                                        onclick={() => reloadLocal(p.id)}
                                        disabled={localBusy !== null}
                                        title={t(
                                            "pluginsSettings.reloadFromFolder",
                                        )}
                                        class="px-2 py-1 rounded text-xs font-semibold text-quark-accent hover:bg-quark-messageHover transition-colors disabled:opacity-50"
                                    >
                                        {localBusy === p.id
                                            ? t("pluginsSettings.reloading")
                                            : t("pluginsSettings.reload")}
                                    </button>
                                {:else if p.source !== "builtin"}
                                    {#if removePending === p.id}
                                        <button
                                            type="button"
                                            onclick={() =>
                                                (removePending = null)}
                                            class="px-2 py-1 rounded text-xs text-quark-textMuted hover:text-quark-textPrimary hover:bg-quark-messageHover transition-colors"
                                        >
                                            {t("common.cancel")}
                                        </button>
                                        <button
                                            type="button"
                                            onclick={() => remove(p.id)}
                                            aria-label={t(
                                                "pluginsSettings.confirmRemove",
                                                { name: p.name },
                                            )}
                                            class="px-2 py-1 rounded text-xs text-white bg-quark-danger hover:bg-quark-dangerHover transition-colors"
                                        >
                                            {t("common.remove")}
                                        </button>
                                    {:else}
                                        <button
                                            type="button"
                                            onclick={() =>
                                                (removePending = p.id)}
                                            disabled={busy[p.id]}
                                            title={t(
                                                "pluginsSettings.removePlugin",
                                            )}
                                            aria-label={t(
                                                "pluginsSettings.remove",
                                                { name: p.name },
                                            )}
                                            class="p-1.5 rounded text-quark-textMuted hover:text-quark-danger hover:bg-quark-messageHover transition-colors disabled:opacity-50"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    {/if}
                                {/if}
                            </div>
                        </div>
                    {/each}
                </div>
            {/if}
        </section>

        <!-- Local folder (plugin development) -->
        <section>
            <p
                class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-3"
            >
                {t("pluginsSettings.localFolder")}
            </p>
            <div class="p-3 rounded bg-quark-backgroundTertiary space-y-3">
                <p class="text-xs text-quark-textPrimary font-medium">
                    {t("pluginsSettings.loadFromFolder")}
                </p>
                <p class="text-xs text-quark-textMuted">
                    {t("pluginsSettings.loadFromFolderHint")}
                </p>
                <input
                    bind:this={folderInput}
                    type="file"
                    webkitdirectory
                    multiple
                    class="hidden"
                    onchange={onFolderInput}
                />
                <button
                    type="button"
                    onclick={() => chooseFolder()}
                    disabled={localBusy !== null}
                    class="px-3 py-1.5 rounded text-sm font-semibold bg-quark-accent hover:bg-quark-accentHover text-white transition-colors disabled:opacity-50"
                    >{t("pluginsSettings.chooseFolder")}</button
                >
                {#if localError}
                    <p class="text-xs text-quark-danger" role="alert">
                        {localError}
                    </p>
                {/if}
            </div>
        </section>

        <!-- Actions -->
        <section>
            <p
                class="text-xs font-semibold text-quark-textMuted uppercase tracking-wide mb-3"
            >
                {t("common.actions")}
            </p>
            <div class="space-y-3">
                <button
                    type="button"
                    onclick={openSync}
                    class="w-full flex items-center justify-center gap-2 px-4 py-2 rounded bg-quark-backgroundTertiary text-sm font-semibold text-quark-textPrimary hover:bg-quark-messageHover transition-colors"
                >
                    <RefreshCw size={16} />
                    {t("pluginsSettings.syncPlugins")}
                </button>

                <button
                    type="button"
                    onclick={disableAll}
                    class="w-full flex items-center justify-center gap-2 px-4 py-2 rounded bg-quark-backgroundTertiary text-sm font-semibold text-quark-textPrimary hover:bg-quark-messageHover transition-colors"
                >
                    <Power size={16} />
                    {t("pluginsSettings.disableAllPlugins")}
                </button>

                <div
                    class="flex items-center gap-3 py-2 border-t border-quark-divider pt-3"
                >
                    <div class="flex-1 min-w-0">
                        <p class="text-sm text-quark-textPrimary">
                            {t("pluginsSettings.autoUpdatePlugins")}
                        </p>
                        <p class="text-xs text-quark-textMuted">
                            {t(
                                "pluginsSettings.automaticallyPullNewerVersionsOfRepo",
                            )}
                        </p>
                    </div>
                    <ToggleSwitch
                        checked={pluginPrefs.autoUpdate}
                        onChange={(next) => toggleAutoUpdate(next)}
                        label={t("pluginsSettings.autoUpdatePlugins")}
                    />
                </div>
            </div>
        </section>
    </div>
{/if}
