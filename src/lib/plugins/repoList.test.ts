import { describe, it, expect } from "vitest";
import { sortInstalledPlugins } from "./repoList";

describe("sortInstalledPlugins", () => {
    it("orders built-ins before local plugins, each alphabetized by name", () => {
        const items = [
            { source: "local" as const, name: "Zebra", id: "z" },
            { source: "builtin" as const, name: "beta", id: "b" },
            { source: "local" as const, name: "apple", id: "a" },
            { source: "builtin" as const, name: "Alpha", id: "al" },
        ];
        expect(sortInstalledPlugins(items).map((i) => i.id)).toEqual([
            "al",
            "b",
            "a",
            "z",
        ]);
    });
    it("does not mutate the input", () => {
        const items = [
            { source: "local" as const, name: "b", id: "b" },
            { source: "builtin" as const, name: "a", id: "a" },
        ];
        const copy = [...items];
        sortInstalledPlugins(items);
        expect(items).toEqual(copy);
    });
});
