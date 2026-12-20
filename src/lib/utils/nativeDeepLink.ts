/** Parses an app deep link that opens a room (moe.crafty.matrix://open?...). */

import { isValidPushTag } from "$lib/utils/pushTag";

export function parseZamDeepLinkUrl(rawUrl: string): {
    roomId: string;
    eventId?: string;
    pushTag?: string;
    userId?: string;
    joinCall: boolean;
} | null {
    try {
        let clean = rawUrl.trim();
        if (clean.startsWith("moe.crafty.matrix://")) {
            clean = clean.replace(
                "moe.crafty.matrix://",
                "https://moe.crafty.matrix/",
            );
        } else if (clean.startsWith("moe.crafty.matrix:/")) {
            clean = clean.replace(
                "moe.crafty.matrix:/",
                "https://moe.crafty.matrix/",
            );
        } else {
            return null;
        }

        const u = new URL(clean);
        if (
            u.pathname === "/oauth" ||
            u.pathname === "/sso" ||
            u.pathname.startsWith("/oauth") ||
            u.pathname.startsWith("/sso")
        ) {
            return null;
        }
        if (u.searchParams.has("code") || u.searchParams.has("loginToken")) {
            return null;
        }

        if (
            u.hostname === "open" &&
            (u.pathname === "" || u.pathname === "/")
        ) {
            // valid host=open
        } else if (
            u.hostname === "moe.crafty.matrix" &&
            u.pathname === "/open"
        ) {
            // valid path=/open
        } else if (u.hostname === "" && u.pathname === "/open") {
            // relative path check
        } else {
            return null;
        }

        const roomId = u.searchParams.get("room");
        if (!roomId || !roomId.startsWith("!")) return null;

        const eventId = u.searchParams.get("event") || undefined;
        const tagParam = u.searchParams.get("tag") || undefined;
        const pushTag =
            tagParam && isValidPushTag(tagParam) ? tagParam : undefined;
        const rawAccount = u.searchParams.get("account") || undefined;
        const userId =
            rawAccount && rawAccount.startsWith("@") ? rawAccount : undefined;
        const callVal = u.searchParams.get("call");
        const joinCall = callVal === "1" || callVal === "true";

        return {
            roomId,
            ...(eventId ? { eventId } : {}),
            ...(pushTag ? { pushTag } : {}),
            ...(userId ? { userId } : {}),
            joinCall,
        };
    } catch {
        return null;
    }
}
