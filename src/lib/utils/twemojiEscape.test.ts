import { describe, expect, it } from "vitest";
import { renderEmoji } from "$lib/utils/twemoji";

describe("renderEmoji markup handling", () => {
    it("escapes markup that has no emoji in it", () => {
        const out = renderEmoji("<img src=x onerror=alert(1)>", "cls");
        expect(out).not.toContain("<img src=x");
    });

    it("escapes markup that sits next to an emoji", () => {
        const out = renderEmoji("😀<img src=x onerror=alert(1)>", "cls");
        expect(out).not.toContain("<img src=x");
        expect(out).toContain("&lt;img");
    });
});
