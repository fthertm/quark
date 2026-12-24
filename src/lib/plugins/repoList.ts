/**
 * Pure helpers for sorting installed plugins: built-ins first, then local
 * (folder-loaded) plugins, each group alphabetized by name (case-insensitive),
 * id as tiebreak. Returns a new array (does not mutate the input).
 *
 * The remote plugin repo feature was removed; only built-ins and local plugins
 * remain.
 */
export interface InstalledPluginSummary {
    source: "builtin" | "local";
    name: string;
    id: string;
}

/** Stable display order for the Installed list: built-ins first, then local
 *  plugins, each group alphabetized by name (case-insensitive), id as tiebreak.
 *  Returns a new array (does not mutate the input). */
export function sortInstalledPlugins<T extends InstalledPluginSummary>(
    items: readonly T[],
): T[] {
    const rank = { builtin: 0, local: 1 } as const;
    return [...items].sort((a, b) => {
        if (a.source !== b.source) return rank[a.source] - rank[b.source];
        const byName = a.name.localeCompare(b.name, undefined, {
            sensitivity: "base",
        });
        return byName !== 0 ? byName : a.id.localeCompare(b.id);
    });
}
