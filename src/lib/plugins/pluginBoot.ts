/**
 * Plugin boot glue — the live glue; the second sanctioned client.ts-adjacent
 * consumer (via the store); wires the pure loader's injected ops to the item-2
 * store; persists the per-device enabled set to localStorage["quark_plugins"].
 *
 * The remote plugin repo feature was removed; only built-ins and local
 * (folder-loaded) plugins remain.
 */
import { t } from "$lib/i18n";
import {
    createPluginLoader,
    type LoadablePlugin,
    type LoaderHostOps,
} from "./loader";
import { BUILTIN_PLUGINS } from "./builtins/index";
import { getCachedBundle, putCachedBundle } from "./bundleCache";
import {
    parsePersistedState,
    serializePersistedState,
    emptyPersistedState,
    type PersistedPluginState,
} from "./pluginPersist";
import type { PluginModule } from "./types";
import type { Manifest } from "./manifest";
import {
    createPluginHost,
    disposePluginHost,
    setInstalledPlugin,
    markPluginEnabled,
    markPluginError,
    removeInstalledPlugin,
    enabledPluginIds,
} from "$lib/stores/plugins.svelte";
import { parseManifest } from "./manifest";
import { satisfiesMinAppVersion } from "./semver";
import { deleteCachedBundle } from "./bundleCache";
import { deletePluginFiles, putLocalPluginFiles } from "./pluginAssets";
import {
    directoryUnder,
    filesFromDirectory,
    filesUnder,
    findPluginDirs,
    readLocalPlugin,
} from "./localPlugin";
import {
    canPickDirectory,
    deleteLocalHandle,
    ensureReadable,
    getLocalHandle,
    saveLocalHandle,
    type LocalFolderRef,
} from "./localHandles";
import { readAndroidFolder } from "./androidFolder";
import { removePluginNative } from "./pluginNative";
import { APP_VERSION } from "$lib/update";
import { hostBridge } from "./hostBridge";
import { openPluginPopover } from "./pluginPopover.svelte";
import { showPluginNotify } from "./pluginNotify";
import { dispatchPluginEvent } from "./pluginDispatch";
import {
    buildSyncPayload,
    parseSyncPayload,
    summarizePull,
    type PluginSyncPayload,
    type LocalSyncSnapshot,
    type PullSummary,
} from "./pluginSync";
// Sanctioned host consumer of the SDK boundary (like hostApi.ts) — sync writes
// self-scoped account data; plugins never import client.ts.
import { persistPluginSync, loadPluginSync } from "../matrix/pluginHost";
import {
    getOwnUserId,
    onAnyTyping,
    onClearRoomEvent,
    onMemberJoin,
    onOwnEventSent,
    onRoomUpdate,
    onSyncPrepared,
    onSyncReconnected,
    setPluginTimelineTypes,
} from "../matrix/client";
import type { MatrixEvent, Room } from "matrix-js-sdk";
import type { PluginEventMap, PluginEventName } from "./types";
import { rendererEventTypes } from "./pluginRenderers";
import { belongsToMainTimeline } from "../utils/threadModel";
import { isPollStartEventType } from "../utils/pollContent";
import { isFileOfferEventType } from "../utils/fileTransfer";
import { watchActiveRoom } from "./pluginNav.svelte";
import { readPluginSettings, writePluginSettings } from "./pluginSettingsStore";
import {
    installedPlugins,
    pluginPrefs,
    setGlobalAutoUpdateState,
    setPluginAutoUpdateState,
    pluginRegistry,
} from "$lib/stores/plugins.svelte";

const STORAGE_KEY = "quark_plugins";

// --- persisted per-device state ---
function readState(): PersistedPluginState {
    try {
        return parsePersistedState(localStorage.getItem(STORAGE_KEY));
    } catch {
        return emptyPersistedState();
    }
}
function writeState(state: PersistedPluginState): void {
    try {
        localStorage.setItem(STORAGE_KEY, serializePersistedState(state));
    } catch {
        /* private mode / quota — best-effort */
    }
}
function setEnabledFlag(pluginId: string, enabled: boolean): void {
    const state = readState();
    const existing = state.plugins[pluginId];
    if (existing) existing.enabled = enabled;
    else {
        const b = BUILTIN_PLUGINS.find((p) => p.manifest.id === pluginId);
        state.plugins[pluginId] = {
            enabled,
            source: b ? "builtin" : "local",
        };
    }
    writeState(state);
}

// --- auto-update get/set (persist + store mirror) ---

export function getGlobalAutoUpdate(): boolean {
    return readState().autoUpdate;
}

export function setGlobalAutoUpdate(v: boolean): void {
    const state = readState();
    state.autoUpdate = v;
    writeState(state);
    setGlobalAutoUpdateState(v);
}

export function getPluginAutoUpdate(id: string): boolean | undefined {
    return readState().plugins[id]?.autoUpdate;
}

export function setPluginAutoUpdate(id: string, v: boolean | undefined): void {
    const state = readState();
    const entry = state.plugins[id];
    if (entry) {
        if (v === undefined) delete entry.autoUpdate;
        else entry.autoUpdate = v;
        writeState(state);
    }
    setPluginAutoUpdateState(id, v);
}

// --- loader wired to the item-2 store ---
const ops: LoaderHostOps = {
    createHost: (id, manifest) => createPluginHost(id, manifest),
    disposeHost: (id) => disposePluginHost(id),
    markEnabled: (id, enabled) => markPluginEnabled(id, enabled),
    markError: (id, error) => markPluginError(id, error),
};
const loader = createPluginLoader(ops);

// --- module import: built-in (direct) + local (blob-import) ---
async function blobImport(code: string): Promise<PluginModule> {
    const url = URL.createObjectURL(
        new Blob([code], { type: "text/javascript" }),
    );
    try {
        const mod = (await import(/* @vite-ignore */ url)) as {
            default?: PluginModule;
        } & Partial<PluginModule>;
        const resolved = mod.default ?? (mod as PluginModule);
        if (typeof resolved?.onload !== "function") {
            throw new Error("plugin bundle has no onload export");
        }
        return resolved;
    } finally {
        URL.revokeObjectURL(url);
    }
}

function builtinLoadable(
    manifest: Manifest,
    module: PluginModule,
): LoadablePlugin {
    return { manifest, source: "builtin", load: () => Promise.resolve(module) };
}

function localLoadable(manifest: Manifest): LoadablePlugin {
    return {
        manifest,
        source: "local",
        async load() {
            const cached = await getCachedBundle(manifest.id);
            if (!cached?.code)
                throw new Error(
                    "The plugin's files are gone from this device. Reload its folder.",
                );
            return blobImport(cached.code);
        },
    };
}

// Cache the loadable per installed plugin so enablePlugin (item-4 UI) can
// re-enable without rebuilding boot state.
const loadables = new Map<string, LoadablePlugin>();

function emit<K extends PluginEventName>(
    name: K,
    payload: PluginEventMap[K],
): void {
    dispatchPluginEvent(
        pluginRegistry.eventSubs.map((e) => e.value),
        name,
        payload,
    );
}

/** Quark's notification path tells plugins it showed one (AppShell). */
export function emitPluginNotification(
    payload: PluginEventMap["notification"],
): void {
    emit("notification", payload);
}

/** Whether a cleartext event counts as a "message" for plugins: what the
 *  main timeline shows as one (not edits or thread replies). */
function isPluginMessage(event: MatrixEvent, timelineTypes: Set<string>) {
    const type = event.getType();
    if (
        type !== "m.room.message" &&
        type !== "m.sticker" &&
        !isPollStartEventType(type) &&
        !isFileOfferEventType(type) &&
        !timelineTypes.has(type)
    )
        return false;
    if (event.isRedacted()) return false;
    if (event.getContent()?.["m.relates_to"]?.rel_type === "m.replace")
        return false;
    return belongsToMainTimeline({
        relatesTo: event.getOriginalContent()?.["m.relates_to"],
        eventId: event.getId() ?? "",
    });
}

function timelinePayload(
    event: MatrixEvent,
    room: Room,
    isLive: boolean,
): PluginEventMap["message"] {
    const sender = event.getSender() ?? "";
    return {
        roomId: room.roomId,
        eventId: event.getId() ?? "",
        sender,
        type: event.getType(),
        content: { ...event.getContent() },
        timestamp: event.getTs(),
        isOwn: sender === getOwnUserId(),
        isLive,
    };
}

/** Subscribe the client events and fan them out to plugin `events.on(...)`
 *  handlers. Payloads are plain + serializable (never live SDK objects),
 *  matching the §6 boundary. dispatchPluginEvent reads
 *  pluginRegistry.eventSubs at fire time, so late-registered subs are seen.
 *  Encrypted events are handed over once they decrypt (onClearRoomEvent).
 *  Returns an unsubscribe-all. */
function initEventBus(): () => void {
    const unsubs: Array<() => void> = [];

    unsubs.push(
        onClearRoomEvent((event, room, isLive) => {
            if (event.getType() === "m.reaction") {
                const rel = event.getContent()["m.relates_to"] as
                    { event_id?: unknown; key?: unknown } | undefined;
                const sender = event.getSender() ?? "";
                emit("reaction-added", {
                    roomId: room.roomId,
                    eventId: event.getId() ?? "",
                    sender,
                    targetEventId:
                        typeof rel?.event_id === "string" ? rel.event_id : null,
                    key: typeof rel?.key === "string" ? rel.key : null,
                    relatesTo: rel ?? null,
                    isOwn: sender === getOwnUserId(),
                    isLive,
                });
                return;
            }
            const types = rendererEventTypes(
                pluginRegistry.messageRenderers.map((e) => e.value),
            );
            if (!isPluginMessage(event, types)) return;
            const payload = timelinePayload(event, room, isLive);
            emit("message", payload);
            emit("timeline", { ...payload });
        }),
    );

    unsubs.push(
        onOwnEventSent((event, room) => {
            emit("message-sent", {
                roomId: room.roomId,
                eventId: event.getId() ?? "",
                type: event.getType(),
                content: { ...event.getContent() },
            });
        }),
    );

    unsubs.push(
        onMemberJoin((roomId, userId, displayName) =>
            emit("member-join", { roomId, userId, displayName }),
        ),
    );

    unsubs.push(
        onAnyTyping((roomId, userIds) => emit("typing", { roomId, userIds })),
    );

    unsubs.push(
        watchActiveRoom((roomId, previousRoomId) =>
            emit("room-enter", { roomId, previousRoomId }),
        ),
    );

    unsubs.push(onRoomUpdate(() => emit("room-update", {})));
    unsubs.push(onSyncPrepared(() => emit("sync", { state: "PREPARED" })));
    unsubs.push(
        onSyncReconnected(() => emit("sync", { state: "RECONNECTED" })),
    );

    return () => {
        for (const u of unsubs) {
            try {
                u();
            } catch {
                /* best-effort teardown */
            }
        }
    };
}

export function initPlugins(): () => void {
    // Wire the imperative UI seam item 8 owns: quark.ui.openPopover routes
    // through hostBridge.openPopover (hostApi.ts). Set once at boot.
    hostBridge.openPopover = openPluginPopover;
    // quark.ui.notify: a neutral toast.
    hostBridge.notify = showPluginNotify;

    // Custom event types a plugin renders join the timeline. Memoized on the
    // registry tick: the timeline filter asks once per event.
    let typesTick = -1;
    let types = new Set<string>();
    setPluginTimelineTypes(() => {
        if (typesTick !== pluginRegistry.tick) {
            typesTick = pluginRegistry.tick;
            types = rendererEventTypes(
                pluginRegistry.messageRenderers.map((e) => e.value),
            );
        }
        return types;
    });

    // Fan client events out to plugin events.on(...) handlers (no-ops safely if
    // the client is not ready yet; the on* helpers guard internally).
    const disposeEventBus = initEventBus();

    const state = readState();
    setGlobalAutoUpdateState(state.autoUpdate);
    for (const [id, entry] of Object.entries(state.plugins)) {
        if (typeof entry.autoUpdate === "boolean")
            setPluginAutoUpdateState(id, entry.autoUpdate);
    }

    // 1) Register built-ins (respect a persisted enable override).
    const toBoot: LoadablePlugin[] = [];
    for (const b of BUILTIN_PLUGINS) {
        const persisted = state.plugins[b.manifest.id];
        const enabled = persisted ? persisted.enabled : b.defaultEnabled;
        setInstalledPlugin({
            manifest: b.manifest,
            source: "builtin",
            enabled,
            error: null,
        });
        const l = builtinLoadable(b.manifest, b.module);
        loadables.set(b.manifest.id, l);
        if (enabled) toBoot.push(l);
    }

    // 2) Register persisted local installs (forward-safe).
    const builtinIds = BUILTIN_PLUGINS.map((p) => p.manifest.id);
    for (const [id, entry] of Object.entries(state.plugins)) {
        if (builtinIds.includes(id)) continue;
        if (entry.source === "local" && entry.manifest) {
            setInstalledPlugin({
                manifest: entry.manifest,
                source: "local",
                enabled: entry.enabled,
                error: null,
            });
            const l = localLoadable(entry.manifest);
            loadables.set(id, l);
            if (entry.enabled) toBoot.push(l);
        }
        // Persisted "repo" entries from before the remote-repo removal are
        // ignored — nothing loads from a remote repo anymore.
    }

    // 3) Boot-load enabled plugins (built-ins first, each error-isolated).
    void loader.bootLoad(toBoot);

    // Disposer: unsubscribe the event bus + disable every loaded plugin.
    return () => {
        disposeEventBus();
        for (const id of [...loadables.keys()]) {
            if (loader.isLoaded(id)) void loader.disable(id);
        }
    };
}

export async function enablePlugin(pluginId: string): Promise<boolean> {
    const l = loadables.get(pluginId);
    if (!l) return false;
    const ok = await loader.enable(l);
    if (ok) setEnabledFlag(pluginId, true);
    return ok;
}

export async function disablePlugin(pluginId: string): Promise<void> {
    await loader.disable(pluginId);
    setEnabledFlag(pluginId, false);
}

/** Uninstall a local plugin: disable it, drop its loadable + cached bundle,
 *  remove its installed record, and delete its persisted entry. Built-ins
 *  cannot be uninstalled. Never throws. */
export async function uninstallPlugin(pluginId: string): Promise<void> {
    const record = installedPlugins[pluginId];
    if (!record || record.source === "builtin") return;
    if (loader.isLoaded(pluginId)) await loader.disable(pluginId);
    loadables.delete(pluginId);
    await deleteCachedBundle(pluginId);
    await deletePluginFiles(pluginId);
    await deleteLocalHandle(pluginId);
    removePluginNative();
    removeInstalledPlugin(pluginId);
    const state = readState();
    delete state.plugins[pluginId];
    writeState(state);
}

/** Kill switch (spec §3.4): disable every currently-enabled plugin. */
export async function disableAllPlugins(): Promise<void> {
    for (const id of enabledPluginIds()) {
        await disablePlugin(id);
    }
}

// --- sync + update orchestration ---

/** Build the local plugin snapshot from persisted state + live settings. */
function localSnapshot(): LocalSyncSnapshot {
    const state = readState();
    const plugins: LocalSyncSnapshot["plugins"] = {};
    for (const [id, record] of Object.entries(installedPlugins)) {
        // A folder on this device can't be installed from elsewhere.
        if (record.source === "local") continue;
        const persisted = state.plugins[id];
        const schema = record.manifest.settings;
        const settings = schema ? readPluginSettings(id, schema) : undefined;
        plugins[id] = {
            enabled: record.enabled,
            source: record.source,
            version: record.manifest.version,
            autoUpdate: persisted?.autoUpdate,
            settings,
        };
    }
    return { autoUpdate: state.autoUpdate, plugins };
}

/** Push the local plugin set + settings to account data. Never throws. */
export async function pushPluginSync(): Promise<{
    ok: boolean;
    error?: string;
}> {
    try {
        await persistPluginSync(buildSyncPayload(localSnapshot()));
        return { ok: true };
    } catch (e) {
        return { ok: false, error: (e as Error).message };
    }
}

/** Read remote account data and diff it against local state. Runs NO plugin
 *  code and mutates nothing — the summary drives the consent UI; applyPull does
 *  the work only after explicit confirmation. */
export async function getPullSummary(): Promise<{
    ok: boolean;
    summary?: PullSummary;
    payload?: PluginSyncPayload;
    error?: string;
}> {
    try {
        const raw = loadPluginSync();
        if (!raw)
            return {
                ok: false,
                error: t("pluginBoot.noPluginSyncDataOnYour"),
            };
        const payload = parseSyncPayload(raw);
        if (!payload)
            return {
                ok: false,
                error: t("pluginBoot.theSyncDataOnYourAccount"),
            };
        return {
            ok: true,
            summary: summarizePull(payload, localSnapshot()),
            payload,
        };
    } catch (e) {
        return { ok: false, error: (e as Error).message };
    }
}

/** Apply a pulled payload: enable/disable + reset settings, and set the global
 *  auto-update flag. Only runs after the user confirmed the pull summary.
 *  Returns the ids that couldn't be applied. */
export async function applyPull(
    payload: PluginSyncPayload,
): Promise<{ failed: { id: string; error: string }[] }> {
    const failed: { id: string; error: string }[] = [];
    setGlobalAutoUpdate(payload.autoUpdate);
    for (const [id, entry] of Object.entries(payload.plugins)) {
        const record = installedPlugins[id];
        if (!record) continue; // nothing to install it from
        // Reset settings first so a plugin re-enabled below reads the pulled values.
        if (entry.settings && record.manifest.settings) {
            writePluginSettings(id, record.manifest.settings, entry.settings);
        }
        if (typeof entry.autoUpdate === "boolean")
            setPluginAutoUpdate(id, entry.autoUpdate);
        if (entry.enabled && !record.enabled) await enablePlugin(id);
        else if (!entry.enabled && record.enabled) await disablePlugin(id);
    }
    return { failed };
}
