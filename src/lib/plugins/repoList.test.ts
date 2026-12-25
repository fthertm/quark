import { describe, it, expect } from "vitest";
import { sortInstalledPlugins } from "./repoList";

describe("sortInstalledPlugins", () => {
    it("orders plugins alphabetically by name, id as tiebreak", () => {
        const items = [
            { source: "builtin" as const, name: "Zebra", id: "z" },
            { source: "builtin" as const, name: "beta", id: "b" },
            { source: "builtin" as const, name: "apple", id: "a" },
            { source: "builtin" as const, name: "Alpha", id: "al" },
        ];
        expect(sortInstalledPlugins(items).map((i) => i.id)).toEqual([
            "al",
            "a",
            "b",
            "z",
        ]);
    });
    it("does not mutate the input", () => {
        const items = [
            { source: "builtin" as const, name: "b", id: "b" },
            { source: "builtin" as const, name: "a", id: "a" },
        ];
        const copy = [...items];
        sortInstalledPlugins(items);
        expect(items).toEqual(copy);
    });
});
