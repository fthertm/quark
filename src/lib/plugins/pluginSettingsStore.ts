/**
 * Per-plugin settings storage — the ONE source of truth for the settings
 * localStorage key. Both hostApi.ts (the plugin's own read/persist) and the
 * Plugin Manager's settings form read/write through this key, so a plugin sees
 * the form's edits and the form seeds/reads the plugin's persisted values.
 * Keys are scoped per account (scopedStorage); a null userId reads/writes
 * nothing. localStorage is touched only inside function bodies
 * (vitest-import-safe). No SDK/DOM-at-module-scope/client.ts imports.
 */
import { readScoped, scopedKey, writeScoped } from "$lib/utils/scopedStorage";
import { coerceValues, type SettingsSchema } from "./settingsSchema";

function settingsBaseKey(pluginId: string): string {
    return `quark.plugin.${pluginId}.settings`;
}

/** Stable per-plugin, per-account settings key. */
export function settingsStorageKey(
    pluginId: string,
    userId: string | null,
): string {
    return scopedKey(settingsBaseKey(pluginId), userId);
}

function readRaw(pluginId: string, userId: string | null): unknown {
    try {
        const raw = readScoped(settingsBaseKey(pluginId), userId);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

/** Current coerced values for a plugin (defaults when missing/corrupt). */
export function readPluginSettings(
    pluginId: string,
    schema: SettingsSchema,
    userId: string | null,
): Record<string, unknown> {
    return coerceValues(schema, readRaw(pluginId, userId));
}

/** Coerce, persist, and return. Best-effort persist (swallows quota errors). */
export function writePluginSettings(
    pluginId: string,
    schema: SettingsSchema,
    values: unknown,
    userId: string | null,
): Record<string, unknown> {
    const coerced = coerceValues(schema, values);
    try {
        const raw = JSON.stringify(coerced);
        if (userId) writeScoped(settingsBaseKey(pluginId), userId, raw);
    } catch {
        /* quota / serialization — best-effort */
    }
    return coerced;
}
