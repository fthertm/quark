import { describe, it, expect, vi } from "vitest";
import { fetchModelBytes, isWasm } from "./modelCache";
import {
    planModelSplit,
    CLOUDFLARE_ASSET_LIMIT_BYTES,
    MODEL_PART_BYTES,
} from "../../../scripts/split-deepfilter-wasm.mjs";

const WASM = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 9]);
const ASSET = {
    url: "https://chat.example.org/_app/immutable/assets/df_bg.H1.wasm",
    label: "DeepFilterNet wasm",
    isValid: isWasm,
};

function bytesResponse(bytes: Uint8Array) {
    return {
        ok: true,
        status: 200,
        arrayBuffer: async () => bytes.slice().buffer,
    };
}

function jsonResponse(body: unknown) {
    return {
        ok: true,
        status: 200,
        json: async () => body,
    };
}

describe("fetchModelBytes", () => {
    it("fetches the single wasm when splitting is off", async () => {
        const fetchFn = vi.fn(async () => bytesResponse(WASM));
        const result = await fetchModelBytes(ASSET, {
            split: false,
            fetchFn: fetchFn as unknown as typeof fetch,
        });
        expect(new Uint8Array(result)).toEqual(WASM);
        expect(fetchFn).toHaveBeenCalledTimes(1);
        expect(fetchFn).toHaveBeenCalledWith(ASSET.url);
    });

    it("fetches and joins parts listed by the manifest", async () => {
        const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === `${ASSET.url}.json`) {
                return jsonResponse({
                    parts: ["df_bg.H1.part0.wasm", "df_bg.H1.part1.wasm"],
                });
            }
            if (url.endsWith("/df_bg.H1.part0.wasm")) {
                return bytesResponse(WASM.slice(0, 4));
            }
            if (url.endsWith("/df_bg.H1.part1.wasm")) {
                return bytesResponse(WASM.slice(4));
            }
            throw new Error(`unexpected fetch ${url}`);
        });
        const result = await fetchModelBytes(ASSET, {
            split: true,
            fetchFn: fetchFn as unknown as typeof fetch,
        });
        expect(new Uint8Array(result)).toEqual(WASM);
        expect(fetchFn).toHaveBeenCalledWith(
            "https://chat.example.org/_app/immutable/assets/df_bg.H1.part0.wasm",
        );
        expect(fetchFn).toHaveBeenCalledWith(
            "https://chat.example.org/_app/immutable/assets/df_bg.H1.part1.wasm",
        );
        expect(fetchFn).not.toHaveBeenCalledWith(ASSET.url);
    });

    it("falls back to the original wasm when the manifest is missing", async () => {
        const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input).endsWith(".json")) {
                return { ok: false, status: 404 };
            }
            return bytesResponse(WASM);
        });
        const result = await fetchModelBytes(ASSET, {
            split: true,
            fetchFn: fetchFn as unknown as typeof fetch,
        });
        expect(new Uint8Array(result)).toEqual(WASM);
        expect(fetchFn).toHaveBeenCalledWith(ASSET.url);
    });

    it("falls back when an SPA fallback answers the manifest with HTML", async () => {
        const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input).endsWith(".json")) {
                return {
                    ok: true,
                    status: 200,
                    json: async () => {
                        throw new SyntaxError("not json");
                    },
                };
            }
            return bytesResponse(WASM);
        });
        const result = await fetchModelBytes(ASSET, {
            split: true,
            fetchFn: fetchFn as unknown as typeof fetch,
        });
        expect(new Uint8Array(result)).toEqual(WASM);
    });

    it("rejects parent-directory part names from the manifest", async () => {
        const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.endsWith(".json")) {
                return jsonResponse({ parts: [".."] });
            }
            return bytesResponse(WASM);
        });
        const result = await fetchModelBytes(ASSET, {
            split: true,
            fetchFn: fetchFn as unknown as typeof fetch,
        });
        expect(new Uint8Array(result)).toEqual(WASM);
        expect(fetchFn).toHaveBeenCalledWith(ASSET.url);
        expect(fetchFn).not.toHaveBeenCalledWith(
            "https://chat.example.org/_app/immutable/assets/",
        );
    });

    it("rejects a corrupt joined result", async () => {
        const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input).endsWith(".json")) {
                return jsonResponse({ parts: ["df_bg.H1.part0.wasm"] });
            }
            return bytesResponse(new Uint8Array([1, 2, 3]));
        });
        await expect(
            fetchModelBytes(ASSET, {
                split: true,
                fetchFn: fetchFn as unknown as typeof fetch,
            }),
        ).rejects.toThrow(/not the expected file/);
    });
});

describe("planModelSplit", () => {
    it("does not split a file within the Cloudflare limit", () => {
        expect(planModelSplit("df_bg.H1.wasm", 1024)).toBeNull();
        expect(
            planModelSplit("df_bg.H1.wasm", CLOUDFLARE_ASSET_LIMIT_BYTES),
        ).toBeNull();
    });

    it("splits the DeepFilterNet wasm into parts under the limit", () => {
        const size = 34_135_648;
        const plan = planModelSplit("df_bg.DnsUDD-k.wasm", size);
        expect(plan).not.toBeNull();
        expect(plan?.manifestName).toBe("df_bg.DnsUDD-k.wasm.json");
        expect(plan?.parts.map((part) => part.name)).toEqual([
            "df_bg.DnsUDD-k.part0.wasm",
            "df_bg.DnsUDD-k.part1.wasm",
        ]);
        expect(plan?.parts[0]).toMatchObject({
            start: 0,
            end: MODEL_PART_BYTES,
        });
        expect(plan?.parts[1]?.end).toBe(size);
        for (const part of plan?.parts ?? []) {
            expect(part.end - part.start).toBeLessThanOrEqual(
                CLOUDFLARE_ASSET_LIMIT_BYTES,
            );
        }
    });

    it("produces enough parts for larger files without gaps or overlap", () => {
        const size = 100 * 1024 * 1024 + 7;
        const plan = planModelSplit("df_bg.X.wasm", size);
        expect(plan?.parts.length).toBeGreaterThan(2);
        let next = 0;
        for (const part of plan?.parts ?? []) {
            expect(part.start).toBe(next);
            expect(part.end).toBeGreaterThan(part.start);
            expect(part.end - part.start).toBeLessThanOrEqual(
                CLOUDFLARE_ASSET_LIMIT_BYTES,
            );
            next = part.end;
        }
        expect(next).toBe(size);
    });
});
