import type { Manifest } from "./manifest";

export interface PersistedPluginEntry {
    enabled: boolean;
    source: "builtin" | "local";
    manifest?: Manifest;
    autoUpdate?: boolean;
}

export interface PersistedPluginState {
    version: 1;
    plugins: Record<string, PersistedPluginEntry>;
    autoUpdate: boolean;
}

export function emptyPersistedState(): PersistedPluginState {
    return { version: 1, plugins: {}, autoUpdate: false };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
    return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function parsePersistedState(raw: string | null): PersistedPluginState {
    if (!raw) return emptyPersistedState();
    let data: unknown;
    try {
        data = JSON.parse(raw);
    } catch {
        return emptyPersistedState();
    }
    if (!isPlainObject(data) || data.version !== 1)
        return emptyPersistedState();
    if (!isPlainObject(data.plugins)) return emptyPersistedState();

    const out = emptyPersistedState();
    if (typeof data.autoUpdate === "boolean") out.autoUpdate = data.autoUpdate;
    for (const [id, rawEntry] of Object.entries(data.plugins)) {
        if (!isPlainObject(rawEntry)) continue;
        const enabled = rawEntry.enabled;
        const source = rawEntry.source;
        if (typeof enabled !== "boolean") continue;
        if (source !== "builtin" && source !== "local") continue;
        const entry: PersistedPluginEntry = { enabled, source };
        if (isPlainObject(rawEntry.manifest))
            entry.manifest = rawEntry.manifest as unknown as Manifest;
        if (typeof rawEntry.autoUpdate === "boolean")
            entry.autoUpdate = rawEntry.autoUpdate;
        out.plugins[id] = entry;
    }
    return out;
}

export function serializePersistedState(state: PersistedPluginState): string {
    return JSON.stringify(state);
}
