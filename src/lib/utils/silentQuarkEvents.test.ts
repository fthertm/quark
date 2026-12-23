import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CALL_KICK_EVENT_TYPE } from "./callKick";
import { STICKER_ATTACHMENT_EVENT_TYPE } from "./stickerAttachment";
import {
    SILENT_QUARK_EVENT_TYPES,
    isSilentQuarkEvent,
} from "./silentQuarkEvents";

const SW = readFileSync(resolve(process.cwd(), "static/sw.js"), "utf8");
const JAVA = readFileSync(
    resolve(
        process.cwd(),
        "android/app/src/main/java/com/fatihertem/quark/MatrixMessagingService.java",
    ),
    "utf8",
);

describe("isSilentQuarkEvent", () => {
    it("marks the call kick command and sticker attachments as silent", () => {
        expect(isSilentQuarkEvent(CALL_KICK_EVENT_TYPE)).toBe(true);
        expect(isSilentQuarkEvent(STICKER_ATTACHMENT_EVENT_TYPE)).toBe(true);
    });

    it("leaves messages and call signalling alone", () => {
        expect(isSilentQuarkEvent("m.room.message")).toBe(false);
        expect(isSilentQuarkEvent("m.room.encrypted")).toBe(false);
        expect(isSilentQuarkEvent("org.matrix.msc4075.rtc.notification")).toBe(
            false,
        );
    });

    it("has no duplicate entries", () => {
        expect(new Set(SILENT_QUARK_EVENT_TYPES).size).toBe(
            SILENT_QUARK_EVENT_TYPES.length,
        );
    });
});

describe("native and worker push paths carry the same silent types", () => {
    for (const type of SILENT_QUARK_EVENT_TYPES) {
        it(`sw.js drops ${type} pushes`, () => {
            expect(SW).toContain(`"${type}"`);
        });
        it(`MatrixMessagingService.java drops ${type} pushes`, () => {
            expect(JAVA).toContain(`"${type}"`);
        });
    }
});
