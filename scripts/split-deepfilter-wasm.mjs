/**
 * Cloudflare Workers static assets have a 25 MiB per-file limit. The
 * DeepFilterNet3 wasm is ~32.6 MiB, so the deploy job splits it into smaller
 * parts and a manifest; `src/lib/audio/modelCache.ts` reassembles them.
 */
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export const CLOUDFLARE_ASSET_LIMIT_BYTES = 25 * 1024 * 1024;
export const MODEL_PART_BYTES = 20 * 1024 * 1024;

/**
 * @param {string} fileName
 * @param {number} size
 * @returns {{ manifestName: string; parts: Array<{ name: string; start: number; end: number }> } | null}
 */
export function planModelSplit(fileName, size) {
    if (!fileName.endsWith(".wasm")) {
        throw new Error(`not a wasm file: ${fileName}`);
    }
    if (size <= CLOUDFLARE_ASSET_LIMIT_BYTES) return null;
    const stem = fileName.slice(0, -".wasm".length);
    const parts = [];
    for (let start = 0, i = 0; start < size; start += MODEL_PART_BYTES, i++) {
        parts.push({
            name: `${stem}.part${i}.wasm`,
            start,
            end: Math.min(start + MODEL_PART_BYTES, size),
        });
    }
    return { manifestName: `${fileName}.json`, parts };
}

/**
 * @param {string} buildDir
 */
export function splitDeepFilterWasm(buildDir) {
    const assetsDir = join(buildDir, "_app", "immutable", "assets");
    const files = readdirSync(assetsDir);
    const models = files.filter((name) => /^df_bg\.[^/]*\.wasm$/.test(name));
    if (models.length === 0) {
        const manifests = files.filter((name) =>
            /^df_bg\.[^/]*\.wasm\.json$/.test(name),
        );
        if (manifests.length === 1) {
            console.log("DeepFilterNet wasm is already split");
            return;
        }
        throw new Error(`no DeepFilterNet wasm found in ${assetsDir}`);
    }
    if (models.length > 1) {
        throw new Error(
            `expected one DeepFilterNet wasm, found: ${models.join(", ")}`,
        );
    }
    const fileName = models[0];
    const bytes = readFileSync(join(assetsDir, fileName));
    const plan = planModelSplit(fileName, bytes.length);
    if (!plan) {
        console.log(
            `DeepFilterNet wasm fits under the Cloudflare limit (${bytes.length} bytes)`,
        );
        return;
    }
    for (const part of plan.parts) {
        if (part.end - part.start > CLOUDFLARE_ASSET_LIMIT_BYTES) {
            throw new Error(`part ${part.name} exceeds the Cloudflare limit`);
        }
        writeFileSync(
            join(assetsDir, part.name),
            bytes.subarray(part.start, part.end),
        );
    }
    writeFileSync(
        join(assetsDir, plan.manifestName),
        JSON.stringify({ parts: plan.parts.map((part) => part.name) }) + "\n",
    );
    rmSync(join(assetsDir, fileName));
    console.log(
        `Split ${fileName} (${bytes.length} bytes) into ${plan.parts.length} parts for Cloudflare`,
    );
}

if (process.argv[1]?.endsWith("split-deepfilter-wasm.mjs")) {
    splitDeepFilterWasm(resolve(process.argv[2] ?? "build"));
}
