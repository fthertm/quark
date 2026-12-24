import { describe, it, expect } from "vitest";
import { isSafeRelPath, isCommitSha } from "./repo";

describe("isSafeRelPath", () => {
    it("accepts safe relative paths", () => {
        expect(isSafeRelPath("manifest.json")).toBe(true);
        expect(isSafeRelPath("plugins/foo/index.ts")).toBe(true);
        expect(isSafeRelPath("a.b-c_d")).toBe(true);
    });
    it("rejects empty and non-strings", () => {
        expect(isSafeRelPath("")).toBe(false);
        expect(isSafeRelPath(null as unknown as string)).toBe(false);
    });
    it("rejects path traversal and separators", () => {
        expect(isSafeRelPath("../foo")).toBe(false);
        expect(isSafeRelPath("foo/../bar")).toBe(false);
        expect(isSafeRelPath("foo\\bar")).toBe(false);
        expect(isSafeRelPath("foo:bar")).toBe(false);
    });
    it("rejects dot segments", () => {
        expect(isSafeRelPath(".")).toBe(false);
        expect(isSafeRelPath("..")).toBe(false);
        expect(isSafeRelPath("./foo")).toBe(false);
        expect(isSafeRelPath("foo/.")).toBe(false);
    });
});

describe("isCommitSha", () => {
    it("accepts valid 40-hex SHAs", () => {
        expect(isCommitSha("a".repeat(40))).toBe(true);
        expect(isCommitSha("0".repeat(40))).toBe(true);
        expect(isCommitSha("f".repeat(40))).toBe(true);
    });
    it("rejects invalid SHAs", () => {
        expect(isCommitSha("short")).toBe(false);
        expect(isCommitSha("a".repeat(41))).toBe(false);
        expect(isCommitSha("g".repeat(40))).toBe(false);
        expect(isCommitSha("")).toBe(false);
    });
});
