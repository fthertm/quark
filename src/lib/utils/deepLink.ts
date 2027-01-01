/**
 * Deep link parsing for the `com.fatihertem.quark://` custom URL scheme.
 * Handles Android App Links / iOS Universal Links / custom scheme links.
 * Not iOS-specific — used on all Capacitor platforms.
 */

import { isValidPushTag } from "$lib/utils/pushTag";

export function parseQuarkDeepLinkUrl(rawUrl: string): {
    roomId: string;
    eventId?: string;
    pushTag?: string;
    userId?: string;
    joinCall: boolean;
} | null {
    try {
        let clean = rawUrl.trim();
        if (clean.startsWith("com.fatihertem.quark://")) {
            clean = clean.replace(
                "com.fatihertem.quark://",
                "https://com.fatihertem.quark/",
            );
        } else if (clean.startsWith("com.fatihertem.quark:/")) {
            clean = clean.replace(
                "com.fatihertem.quark:/",
                "https://com.fatihertem.quark/",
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
            u.hostname === "com.fatihertem.quark" &&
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
