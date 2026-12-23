import { describe, it, expect } from "vitest";
import { callWidgetKey, widgetIdFromTileKey } from "./callWidgets";

describe("callWidgetKey", () => {
    it("prefixes the widget id", () => {
        expect(callWidgetKey("quark_abc")).toBe("widget:quark_abc");
    });
});

describe("widgetIdFromTileKey", () => {
    it("round-trips a widget key", () => {
        expect(widgetIdFromTileKey(callWidgetKey("quark_abc"))).toBe(
            "quark_abc",
        );
    });

    it("returns null for a video tile key", () => {
        expect(widgetIdFromTileKey("@a:x:D1:camera")).toBeNull();
        expect(widgetIdFromTileKey("@a:x:D1:screenshare")).toBeNull();
    });

    it("returns null for a missing or empty key", () => {
        expect(widgetIdFromTileKey(null)).toBeNull();
        expect(widgetIdFromTileKey("")).toBeNull();
        expect(widgetIdFromTileKey("widget:")).toBeNull();
    });
});
