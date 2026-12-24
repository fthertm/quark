/**
 * Pure serialize/deserialize of the plugin-sync account-data payload
 * (com.fatihertem.quark.plugins). No SDK/DOM/localStorage imports — the boot
 * glue feeds it a plain snapshot and hands the parsed result to the manager UI.
 *
 * The remote plugin repo feature was removed; sync now only covers built-ins
 * and local plugins.
 */

function isPlainObject(v: unknown): v is Record<string, unknown> {
    return typeof v === "object" && v !== null && !Array.isArray(v);
}

export interface PluginSyncEntry {
    enabled: boolean;
    source: "builtin" | "local";
    version?: string;
    autoUpdate?: boolean;
    settings?: Record<string, unknown>;
}

export interface PluginSyncPayload {
    version: 1;
    plugins: Record<string, PluginSyncEntry>;
    autoUpdate: boolean;
}

export interface LocalSyncSnapshot {
    autoUpdate: boolean;
    plugins: Record<string, PluginSyncEntry>;
}

/** Whitelist an entry's fields so nothing extraneous is written to the wire. */
function cleanEntry(e: PluginSyncEntry): PluginSyncEntry {
    const out: PluginSyncEntry = { enabled: e.enabled, source: e.source };
    if (typeof e.version === "string") out.version = e.version;
    if (typeof e.autoUpdate === "boolean") out.autoUpdate = e.autoUpdate;
    if (isPlainObject(e.settings)) out.settings = { ...e.settings };
    return out;
}

export function buildSyncPayload(local: LocalSyncSnapshot): PluginSyncPayload {
    const plugins: Record<string, PluginSyncEntry> = {};
    for (const [id, e] of Object.entries(local.plugins)) {
        plugins[id] = cleanEntry(e);
    }
    return {
        version: 1,
        plugins,
        autoUpdate: !!local.autoUpdate,
    };
}

export function parseSyncPayload(raw: unknown): PluginSyncPayload | null {
    if (!isPlainObject(raw) || raw.version !== 1) return null;
    const out: PluginSyncPayload = {
        version: 1,
        plugins: {},
        autoUpdate: false,
    };
    if (typeof raw.autoUpdate === "boolean") out.autoUpdate = raw.autoUpdate;
    if (isPlainObject(raw.plugins)) {
        for (const [id, rawEntry] of Object.entries(raw.plugins)) {
            if (!isPlainObject(rawEntry)) continue;
            if (typeof rawEntry.enabled !== "boolean") continue;
            if (rawEntry.source !== "builtin" && rawEntry.source !== "local")
                continue;
            const entry: PluginSyncEntry = {
                enabled: rawEntry.enabled,
                source: rawEntry.source,
            };
            if (typeof rawEntry.version === "string")
                entry.version = rawEntry.version;
            if (typeof rawEntry.autoUpdate === "boolean")
                entry.autoUpdate = rawEntry.autoUpdate;
            if (isPlainObject(rawEntry.settings))
                entry.settings = { ...rawEntry.settings };
            out.plugins[id] = entry;
        }
    }
    return out;
}

export interface PullSummary {
    toEnable: string[];
    toDisable: string[];
    settingsChanges: string[];
    /** Plugins the pull can't bring here (no local source to install from). */
    notInstalledHere: {
        id: string;
        source: "builtin" | "local";
    }[];
    autoUpdateChange: boolean | null;
    autoUpdateOverrides: { id: string; value: boolean }[];
}

function settingsEqual(
    a?: Record<string, unknown>,
    b?: Record<string, unknown>,
): boolean {
    return JSON.stringify(a ?? {}) === JSON.stringify(b ?? {});
}

export function summarizePull(
    remote: PluginSyncPayload,
    local: LocalSyncSnapshot,
): PullSummary {
    const toEnable: string[] = [];
    const toDisable: string[] = [];
    const settingsChanges: string[] = [];
    const notInstalledHere: PullSummary["notInstalledHere"] = [];
    const autoUpdateOverrides: { id: string; value: boolean }[] = [];

    for (const [id, r] of Object.entries(remote.plugins)) {
        const l = local.plugins[id];
        if (!l) {
            notInstalledHere.push({ id, source: r.source });
            continue;
        }
        if (r.enabled && !l.enabled) toEnable.push(id);
        if (!r.enabled && l.enabled) toDisable.push(id);
        if (!settingsEqual(r.settings, l.settings)) settingsChanges.push(id);
        if (
            typeof r.autoUpdate === "boolean" &&
            r.autoUpdate !== l.autoUpdate
        ) {
            autoUpdateOverrides.push({ id, value: r.autoUpdate });
        }
    }

    return {
        toEnable,
        toDisable,
        settingsChanges,
        notInstalledHere,
        autoUpdateChange:
            remote.autoUpdate !== local.autoUpdate ? remote.autoUpdate : null,
        autoUpdateOverrides,
    };
}

/** Narrow a pull payload down to just the plugins in `failedIds` so a retry
 *  re-attempts only what failed instead of re-applying everything else. */
export function failedPullSubset(
    payload: PluginSyncPayload,
    failedIds: string[],
): PluginSyncPayload {
    const wanted = new Set(failedIds);
    const plugins: Record<string, PluginSyncEntry> = {};
    for (const [id, entry] of Object.entries(payload.plugins)) {
        if (wanted.has(id)) plugins[id] = entry;
    }
    return {
        version: payload.version,
        plugins,
        autoUpdate: payload.autoUpdate,
    };
}
