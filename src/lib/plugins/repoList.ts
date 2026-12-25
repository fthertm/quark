/**
 * Pure helpers for sorting installed plugins: built-ins first, then local
 * (folder-loaded) plugins, each group alphabetized by name (case-insensitive),
 * id as tiebreak. Returns a new array (does not mutate the input).
 *
 * The remote plugin repo feature was removed; only built-ins and local plugins
 * remain.
 */
export interface InstalledPluginSummary {
    source: "builtin";
    name: string;
    id: string;
}

/** Stable display order for the Installed list: alphabetized by name
 *  (case-insensitive), id as tiebreak. Returns a new array (does not mutate
 *  the input). */
export function sortInstalledPlugins<T extends InstalledPluginSummary>(
    items: readonly T[],
): T[] {
    return [...items].sort((a, b) => {
        const byName = a.name.localeCompare(b.name, undefined, {
            sensitivity: "base",
        });
        return byName !== 0 ? byName : a.id.localeCompare(b.id);
    });
}
