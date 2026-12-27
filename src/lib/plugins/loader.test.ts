import { describe, it, expect, vi } from "vitest";
import { createPluginLoader, type LoadablePlugin } from "./loader";
import type { Manifest } from "./manifest";
import type { PluginModule, QuarkPluginApi } from "./types";

function fakeOps() {
    const enabled: Record<string, boolean> = {};
    const errors: Record<string, string | null> = {};
    const disposed: string[] = [];
    const quark = {} as QuarkPluginApi;
    return {
        enabled,
        errors,
        disposed,
        ops: {
            createHost: vi.fn((_id: string, _m: Manifest) => ({ quark })),
            disposeHost: vi.fn((id: string) => {
                disposed.push(id);
            }),
            markEnabled: vi.fn((id: string, v: boolean) => (enabled[id] = v)),
            markError: vi.fn(
                (id: string, e: string | null) => (errors[id] = e),
            ),
        },
    };
}

const manifest = (id: string): Manifest => ({
    id,
    name: id,
    version: "1.0.0",
    description: "d",
    author: "a",
    entry: "main.js",
});

function loadable(
    id: string,
    source: "builtin",
    mod: PluginModule | (() => Promise<PluginModule>),
): LoadablePlugin {
    return {
        manifest: manifest(id),
        source,
        load: typeof mod === "function" ? mod : () => Promise.resolve(mod),
    };
}

describe("createPluginLoader", () => {
    it("enable() calls onload and marks enabled", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        const onload = vi.fn();
        const ok = await loader.enable(loadable("p", "builtin", { onload }));
        expect(ok).toBe(true);
        expect(onload).toHaveBeenCalledOnce();
        expect(f.enabled["p"]).toBe(true);
        expect(f.errors["p"]).toBe(null);
        expect(loader.isLoaded("p")).toBe(true);
    });

    it("isolates a throwing onload: disposes, flags error, returns false", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        const ok = await loader.enable(
            loadable("bad", "builtin", {
                onload() {
                    throw new Error("boom");
                },
            }),
        );
        expect(ok).toBe(false);
        expect(f.disposed).toContain("bad");
        expect(f.enabled["bad"]).toBe(false);
        expect(f.errors["bad"]).toContain("boom");
        expect(loader.isLoaded("bad")).toBe(false);
    });

    it("isolates a rejecting load()", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        const ok = await loader.enable(
            loadable("badimport", "builtin", () =>
                Promise.reject(new Error("network")),
            ),
        );
        expect(ok).toBe(false);
        expect(f.errors["badimport"]).toContain("network");
    });

    it("disable() calls onunload then disposes", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        const onunload = vi.fn();
        await loader.enable(
            loadable("p", "builtin", { onload() {}, onunload }),
        );
        await loader.disable("p");
        expect(onunload).toHaveBeenCalledOnce();
        expect(f.disposed).toContain("p");
        expect(f.enabled["p"]).toBe(false);
        expect(loader.isLoaded("p")).toBe(false);
    });

    it("disable() survives a throwing onunload", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        await loader.enable(
            loadable("p", "builtin", {
                onload() {},
                onunload() {
                    throw new Error("unload boom");
                },
            }),
        );
        await expect(loader.disable("p")).resolves.toBeUndefined();
        expect(f.disposed).toContain("p");
    });

    it("enable→disable→enable leaves no stale retained module", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        const l = loadable("p", "builtin", { onload() {} });
        await loader.enable(l);
        await loader.disable("p");
        await loader.enable(l);
        expect(loader.isLoaded("p")).toBe(true);
        // createHost called once per enable (2), never left double-registered
        expect(f.ops.createHost).toHaveBeenCalledTimes(2);
    });

    it("does not re-throw when a cleanup op throws during a failed enable", async () => {
        const f = fakeOps();
        f.ops.markError = vi.fn(() => {
            throw new Error("store write failed");
        });
        const loader = createPluginLoader(f.ops);
        await expect(
            loader.enable(
                loadable("bad", "builtin", {
                    onload() {
                        throw new Error("boom");
                    },
                }),
            ),
        ).resolves.toBe(false);
    });

    it("isolates a module missing onload (malformed bundle)", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        const ok = await loader.enable(
            loadable("nofn", "builtin", () =>
                Promise.resolve({} as unknown as PluginModule),
            ),
        );
        expect(ok).toBe(false);
        expect(f.enabled["nofn"]).toBe(false);
        expect(f.errors["nofn"]).toBeTruthy();
        expect(loader.isLoaded("nofn")).toBe(false);
    });

    it("disable() survives an async-rejecting onunload", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        await loader.enable(
            loadable("p", "builtin", {
                onload() {},
                onunload: () => Promise.reject(new Error("async unload boom")),
            }),
        );
        await expect(loader.disable("p")).resolves.toBeUndefined();
        expect(f.disposed).toContain("p");
        expect(f.enabled["p"]).toBe(false);
    });

    it("disable() of a never-enabled plugin resolves and still disposes", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        await expect(loader.disable("ghost")).resolves.toBeUndefined();
        expect(f.disposed).toContain("ghost");
        expect(f.enabled["ghost"]).toBe(false);
        expect(loader.isLoaded("ghost")).toBe(false);
    });

    it("bootLoad does not mutate the input array order", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        const input = [
            loadable("localX", "builtin", { onload() {} }),
            loadable("builtinY", "builtin", { onload() {} }),
        ];
        const before = input.map((p) => p.manifest.id);
        await loader.bootLoad(input);
        expect(input.map((p) => p.manifest.id)).toEqual(before);
    });

    it("queues disable behind an in-flight enable and tears down after onload", async () => {
        const f = fakeOps();
        const order: string[] = [];
        f.ops.createHost = vi.fn((_id: string) => {
            order.push("createHost");
            return { quark: {} as QuarkPluginApi };
        });
        f.ops.disposeHost = vi.fn((id: string) => {
            order.push("disposeHost");
            f.disposed.push(id);
        });
        const loader = createPluginLoader(f.ops);
        let releaseLoad!: (mod: PluginModule) => void;
        const loading = new Promise<PluginModule>((resolve) => {
            releaseLoad = resolve;
        });
        const p = loadable("p", "builtin", () => loading);
        const mod: PluginModule = {
            onload() {
                order.push("onload");
            },
            onunload() {
                order.push("onunload");
            },
        };
        const enabling = loader.enable(p);
        const disabling = loader.disable("p");
        releaseLoad(mod);
        await Promise.all([enabling, disabling]);

        expect(order).toEqual([
            "createHost",
            "onload",
            "onunload",
            "disposeHost",
        ]);
        expect(loader.isLoaded("p")).toBe(false);
        expect(f.enabled["p"]).toBe(false);
    });

    it("queues a second enable behind an in-flight disable", async () => {
        const f = fakeOps();
        const loader = createPluginLoader(f.ops);
        let releaseUnload!: () => void;
        const unloading = new Promise<void>((resolve) => {
            releaseUnload = resolve;
        });
        const onload = vi.fn();
        const l = loadable("p", "builtin", {
            onload,
            onunload: () => unloading,
        });
        await loader.enable(l);
        const disabling = loader.disable("p");
        const enabling = loader.enable(l);
        expect(onload).toHaveBeenCalledTimes(1);
        releaseUnload();
        await Promise.all([disabling, enabling]);

        expect(onload).toHaveBeenCalledTimes(2);
        expect(loader.isLoaded("p")).toBe(true);
        expect(f.enabled["p"]).toBe(true);
        expect(f.ops.createHost).toHaveBeenCalledTimes(2);
    });
});
