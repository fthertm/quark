/**
 * Files a plugin ships beside its bundle (manifest `assets`): checked against
 * their SHA-256 before use. Built-in plugins have no asset files.
 */

import type { ManifestFile } from "./manifest";

export const PLUGIN_FILES_CACHE = "quark-plugin-files-v1";
const OWNER_HEADER = "x-quark-plugin";

/** A plugin's file source: built-ins have none (null). */
export type PluginFileSource = null;

export async function sha256Hex(bytes: ArrayBuffer): Promise<string> {
    const d = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    let s = "";
    for (const b of d) s += b.toString(16).padStart(2, "0");
    return s;
}

/** Throws unless `bytes` is exactly the file the manifest describes. */
export async function verifyPluginFile(
    file: ManifestFile,
    bytes: ArrayBuffer,
): Promise<void> {
    if (bytes.byteLength !== file.size)
        throw new Error(
            `${file.path}: ${bytes.byteLength} bytes, manifest says ${file.size}`,
        );
    const got = await sha256Hex(bytes);
    if (got !== file.sha256)
        throw new Error(`${file.path}: SHA-256 doesn't match the manifest`);
}

async function openCache(): Promise<Cache | null> {
    if (typeof caches === "undefined") return null;
    try {
        return await caches.open(PLUGIN_FILES_CACHE);
    } catch {
        return null; // storage blocked: fetch every time
    }
}

/** Drop every cached file of a plugin (uninstall). Built-in plugins have no
 *  cached files, so this is a no-op for them. */
export async function deletePluginFiles(pluginId: string): Promise<void> {
    const cache = await openCache();
    if (!cache) return;
    try {
        for (const req of await cache.keys()) {
            const res = await cache.match(req);
            if (res?.headers.get(OWNER_HEADER) === pluginId)
                await cache.delete(req);
        }
    } catch {
        /* best effort */
    }
}

/** quark.assets for one plugin. Built-in plugins have no asset files, so every
 *  access throws. */
export function createAssetAccess(
    pluginId: string,
    _files: ManifestFile[] | undefined,
    _source: PluginFileSource | null,
) {
    const find = (path: string): ManifestFile => {
        throw new Error(`"${path}" isn't in the plugin's manifest assets`);
    };
    return {
        get: async (_path: string) => {
            const f = find(_path);
            throw new Error("built-in plugins have no asset files");
        },
        url: async (_path: string, _type = "application/octet-stream") => {
            const f = find(_path);
            throw new Error("built-in plugins have no asset files");
        },
        cached: async (_path: string) => false,
    };
}
