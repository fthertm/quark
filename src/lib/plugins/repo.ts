/**
 * Pure path and commit-SHA validation helpers, kept after the remote plugin
 * repo feature was removed. `pluginPersist.ts` and `pluginSync.ts` use these
 * when reading legacy persisted state; nothing fetches from GitHub anymore.
 */

const SAFE_SEGMENT = /^[A-Za-z0-9._-]+$/;

/** Check whether a relative path is safe (no .., /, \, :, and each segment
 *  matches [A-Za-z0-9._-]+). */
export function isSafeRelPath(p: string): boolean {
    if (typeof p !== "string" || p === "") return false;
    if (p.includes("\\") || p.includes(":")) return false;
    const segments = p.split("/");
    if (segments.length === 0) return false;
    for (const seg of segments) {
        if (seg === "" || seg === "." || seg === "..") return false;
        if (!SAFE_SEGMENT.test(seg)) return false;
    }
    return true;
}

/** Check whether a string is a valid Git commit SHA (40 lowercase hex characters). */
export function isCommitSha(s: string): boolean {
    return typeof s === "string" && /^[0-9a-f]{40}$/.test(s);
}
