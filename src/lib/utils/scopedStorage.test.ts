import { describe, it, expect, beforeEach } from "vitest";
import {
    scopedKey,
    readScoped,
    writeScoped,
    removeScoped,
} from "./scopedStorage";

beforeEach(() => localStorage.clear());

describe("scopedKey", () => {
    it("suffixes the base key with the user id", () => {
        expect(scopedKey("matrix_last_space", "@a:x.org")).toBe(
            "matrix_last_space:@a:x.org",
        );
    });

    it("falls back to the bare key without a user id", () => {
        expect(scopedKey("matrix_last_space", null)).toBe("matrix_last_space");
    });
});

describe("readScoped", () => {
    it("reads the scoped key for its account", () => {
        localStorage.setItem("matrix_last_space:@a:x.org", "!space:x.org");
        expect(readScoped("matrix_last_space", "@a:x.org")).toBe(
            "!space:x.org",
        );
        expect(readScoped("matrix_last_space", "@b:x.org")).toBeNull();
    });

    it("does not adopt the bare key: no legacy fallback", () => {
        localStorage.setItem("matrix_last_space", "!space:x.org");
        expect(readScoped("matrix_last_space", "@a:x.org")).toBeNull();
        // The bare key is left untouched: nothing is copied or deleted.
        expect(localStorage.getItem("matrix_last_space")).toBe("!space:x.org");
        expect(localStorage.getItem("matrix_last_space:@a:x.org")).toBeNull();
    });

    it("prefers the scoped value when both keys exist", () => {
        localStorage.setItem("matrix_last_space", "legacy");
        localStorage.setItem("matrix_last_space:@a:x.org", "scoped");
        expect(readScoped("matrix_last_space", "@a:x.org")).toBe("scoped");
    });

    it("returns null without a user id: never reads the shared bare key", () => {
        localStorage.setItem("matrix_last_space", "!space:x.org");
        expect(readScoped("matrix_last_space", null)).toBeNull();
    });

    it("returns null when neither key exists", () => {
        expect(readScoped("matrix_last_space", "@a:x.org")).toBeNull();
    });
});

describe("writeScoped / removeScoped", () => {
    it("round-trips per account without touching other accounts", () => {
        writeScoped("k", "@a:x.org", "va");
        writeScoped("k", "@b:x.org", "vb");
        expect(readScoped("k", "@a:x.org")).toBe("va");
        expect(readScoped("k", "@b:x.org")).toBe("vb");
        removeScoped("k", "@a:x.org");
        expect(readScoped("k", "@a:x.org")).toBeNull();
        expect(readScoped("k", "@b:x.org")).toBe("vb");
    });
});
