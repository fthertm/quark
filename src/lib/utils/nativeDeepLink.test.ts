import { describe, it, expect } from "vitest";
import { parseQuarkDeepLinkUrl } from "./nativeDeepLink";
import { newPushTag } from "./pushTag";

describe("parseQuarkDeepLinkUrl", () => {
    it("parses Quark deep link URLs correctly", () => {
        const tag = newPushTag();
        const link1 = `com.fatihertem.quark://open?room=!room1:example.com&event=$evt1&tag=${tag}&account=@alice:example.com&call=true`;
        const parsed1 = parseQuarkDeepLinkUrl(link1);
        expect(parsed1).toEqual({
            roomId: "!room1:example.com",
            eventId: "$evt1",
            pushTag: tag,
            userId: "@alice:example.com",
            joinCall: true,
        });

        const link2 = "com.fatihertem.quark:/open?room=!room2:example.com";
        const parsed2 = parseQuarkDeepLinkUrl(link2);
        expect(parsed2).toEqual({
            roomId: "!room2:example.com",
            joinCall: false,
        });

        // Ignore OAuth/SSO
        expect(
            parseQuarkDeepLinkUrl("com.fatihertem.quark://oauth?code=xyz"),
        ).toBeNull();
        expect(
            parseQuarkDeepLinkUrl(
                "com.fatihertem.quark://open?room=!room1:example.com&code=xyz",
            ),
        ).toBeNull();
    });
});
