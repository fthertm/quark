import { describe, it, expect } from "vitest";
import { parseZamDeepLinkUrl } from "./nativeDeepLink";
import { newPushTag } from "./pushTag";

describe("parseZamDeepLinkUrl", () => {
    it("parses Zam deep link URLs correctly", () => {
        const tag = newPushTag();
        const link1 = `moe.crafty.matrix://open?room=!room1:example.com&event=$evt1&tag=${tag}&account=@alice:example.com&call=true`;
        const parsed1 = parseZamDeepLinkUrl(link1);
        expect(parsed1).toEqual({
            roomId: "!room1:example.com",
            eventId: "$evt1",
            pushTag: tag,
            userId: "@alice:example.com",
            joinCall: true,
        });

        const link2 = "moe.crafty.matrix:/open?room=!room2:example.com";
        const parsed2 = parseZamDeepLinkUrl(link2);
        expect(parsed2).toEqual({
            roomId: "!room2:example.com",
            joinCall: false,
        });

        // Ignore OAuth/SSO
        expect(
            parseZamDeepLinkUrl("moe.crafty.matrix://oauth?code=xyz"),
        ).toBeNull();
        expect(
            parseZamDeepLinkUrl(
                "moe.crafty.matrix://open?room=!room1:example.com&code=xyz",
            ),
        ).toBeNull();
    });
});
