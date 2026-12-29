import { beforeEach, describe, expect, it, vi } from "vitest";

const vault = vi.hoisted(() => ({
    available: true,
    values: new Map<string, string>(),
    kvGet: vi.fn(async (key: string) => vault.values.get(key) ?? null),
    kvSet: vi.fn(async (key: string, value: string) => {
        vault.values.set(key, value);
    }),
    kvDelete: vi.fn(async (key: string) => {
        vault.values.delete(key);
    }),
}));

vi.mock("$lib/nativeVault", () => ({
    vaultAvailable: () => vault.available,
    kvGet: vault.kvGet,
    kvSet: vault.kvSet,
    kvDelete: vault.kvDelete,
}));

import {
    clearPrivateAccountDataLocal,
    PRIVATE_KEY_STORAGE,
    readPrivateKeyLocal,
    writePrivateKeyLocal,
} from "./privateAccountDataStorage";

beforeEach(() => {
    localStorage.clear();
    vault.values.clear();
    vault.available = true;
    vi.clearAllMocks();
});

describe("private account key local storage", () => {
    it("writes and reads the key through the native vault", async () => {
        await writePrivateKeyLocal("@a:x", "encoded-key");

        expect(vault.kvSet).toHaveBeenCalledWith(
            `${PRIVATE_KEY_STORAGE}:@a:x`,
            "encoded-key",
        );
        await expect(readPrivateKeyLocal("@a:x")).resolves.toBe("encoded-key");
    });

    it("falls back to a legacy localStorage copy only for reads", async () => {
        localStorage.setItem(`${PRIVATE_KEY_STORAGE}:@a:x`, "legacy-key");

        await expect(readPrivateKeyLocal("@a:x")).resolves.toBe("legacy-key");
    });

    it("clears the key from the native vault and legacy localStorage", async () => {
        await writePrivateKeyLocal("@a:x", "encoded-key");
        localStorage.setItem(`${PRIVATE_KEY_STORAGE}:@a:x`, "legacy-key");

        clearPrivateAccountDataLocal("@a:x");

        await vi.waitFor(() =>
            expect(vault.kvDelete).toHaveBeenCalledWith(
                `${PRIVATE_KEY_STORAGE}:@a:x`,
            ),
        );
        expect(localStorage.getItem(`${PRIVATE_KEY_STORAGE}:@a:x`)).toBeNull();
    });
});
