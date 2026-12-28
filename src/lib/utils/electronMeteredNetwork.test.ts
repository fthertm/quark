import { describe, it, expect, vi } from "vitest";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { isMeteredNetwork } = require(
    join(
        dirname(fileURLToPath(import.meta.url)),
        "../../../electron/meteredNetwork.cjs",
    ),
);

describe("isMeteredNetwork", () => {
    it.each([
        ["Fixed\r\n", true],
        ["Variable\r\n", true],
        ["Unrestricted\r\n", false],
        ["Unknown\r\n", false],
        ["", false],
    ])("reads the Windows connection cost %j", async (out, metered) => {
        const run = async () => out;
        expect(await isMeteredNetwork({ platform: "win32", run })).toBe(
            metered,
        );
    });

    it("does not probe unsupported Linux desktop builds", async () => {
        const run = vi.fn();
        expect(await isMeteredNetwork({ platform: "linux", run })).toBe(false);
        expect(run).not.toHaveBeenCalled();
    });

    it("counts as unmetered when nothing can tell", async () => {
        const run = () => Promise.reject(new Error("ENOENT"));
        for (const platform of ["win32", "linux", "darwin"])
            expect(await isMeteredNetwork({ platform, run })).toBe(false);
    });
});
