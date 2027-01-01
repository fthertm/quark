/**
 * Push notification integration for Android. Single transport:
 *   - FCM via Capacitor, delivered through the Quark Cloudflare Worker push gateway.
 *
 * On startup (after login), call initPush(). It will:
 *   1. Request notification permission
 *   2. Get the FCM token
 *   3. Register a Matrix pusher with the homeserver pointing at the Cloudflare Worker gateway
 */

import { Capacitor } from "@capacitor/core";
import { PushNotifications, type Token } from "@capacitor/push-notifications";
import {
    checkPusherGateway,
    mergeGatewayStatus,
    type PusherGatewayStatus,
} from "$lib/utils/pusherVerification";
import { webPushAppId, webPushGatewayUrl } from "$lib/webPush";
import { nativeNotificationIds } from "$lib/utils/nativeNotificationId";
import { ensurePushTag } from "$lib/stores/accounts.svelte";
import { pushTagPayload } from "$lib/utils/pushTag";
import { navigateToRoom } from "$lib/stores/rooms.svelte";
import { notificationBodyHidden } from "$lib/stores/settings.svelte";
import { t } from "$lib/i18n";

// URL of the Quark Cloudflare Worker push gateway's notify endpoint, e.g.
//   https://quark.fatihertem.com/_matrix/push/v1/notify?token=...
// Set at build time via the VITE_PUSH_GATEWAY_URL env var. There is no default:
// a build with no gateway sends no pusher anywhere. The host that receives the
// push payload must be one the operator chose, never one baked into the source.
const PUSH_GATEWAY_URL = (
    (import.meta.env as Record<string, string | undefined>)
        .VITE_PUSH_GATEWAY_URL ?? ""
).trim();

// Must match the app_id configured for this app in the Worker (app_id `com.fatihertem.quark`).
const APP_ID = "com.fatihertem.quark";

// Prefix of the pusher's device_display_name; stale-pusher cleanup and the
// debug check match on it.
const DEVICE_LABEL = "Android";

let pushInitialised = false;
let registeredPushkey: string | null = null;
let registeredGateway: string | null = null;
let registeredAppId: string | null = null;
let registeredDataSig: string | null = null;

// ── Diagnostics ────────────────────────────────────────────────────────────
// Live snapshot of what push setup did this session, surfaced in Settings →
// Debug Info so push can be diagnosed on devices with no dev console.

export interface PushDebugState {
    native: boolean;
    gatewayUrl: string;
    pushEnabled: boolean;
    permission: string; // "granted" | "denied" | "prompt" | "unknown"
    fcmToken: string | null;
    pusherRegistered: boolean;
    lastError: string | null;
    // Set when the homeserver reports our pusher routing to a gateway other
    // than the one we asked for (SEC-L4). Not a registration failure, so kept
    // separate from lastError.
    gatewayWarning: string | null;
}

export const pushDebug: PushDebugState = {
    native: Capacitor.isNativePlatform(),
    gatewayUrl: PUSH_GATEWAY_URL,
    pushEnabled: false, // set in initPush
    permission: "unknown",
    fcmToken: null,
    pusherRegistered: false,
    lastError: null,
    gatewayWarning: null,
};

export async function initPush(
    matrixClient: import("matrix-js-sdk").MatrixClient,
): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    if (pushInitialised) return;
    pushInitialised = true;

    try {
        // Request permission. These calls only touch POST_NOTIFICATIONS, not
        // Firebase, so they are safe.
        let permission = await PushNotifications.checkPermissions();
        if (permission.receive === "prompt") {
            permission = await PushNotifications.requestPermissions();
        }
        pushDebug.permission = permission.receive;
        if (permission.receive !== "granted") {
            // Not latched: granting later from Settings re-runs this.
            pushInitialised = false;
            pushDebug.lastError = "Notification permission not granted";
            console.warn("[push] Notification permission denied");
            return;
        }

        const gatewayConfigured = PUSH_GATEWAY_URL.startsWith("https://");
        pushDebug.pushEnabled = gatewayConfigured;

        if (!gatewayConfigured) {
            pushInitialised = false;
            pushDebug.lastError =
                "No push gateway configured (VITE_PUSH_GATEWAY_URL)";
            console.info("[push] No push gateway - push disabled.");
            return;
        }

        await initFcm(matrixClient);
    } catch (err) {
        pushInitialised = false;
        pushDebug.lastError = "Push init failed: " + String(err);
        console.warn("[push] Push init failed - continuing without push.", err);
    }
}

async function initFcm(
    matrixClient: import("matrix-js-sdk").MatrixClient,
): Promise<void> {
    PushNotifications.addListener("registration", async (token: Token) => {
        // Never log the token itself: it's a long-lived device-correlating
        // credential, and anything on the console is reachable through adb,
        // remote debugging and crash reporters. Settings → Debug Info shows
        // a truncated form when a human actually needs to compare it.
        console.log("[push] FCM registration received");
        pushDebug.fcmToken = token.value;
        await registerPusher(matrixClient, token.value, PUSH_GATEWAY_URL);
    });

    PushNotifications.addListener("registrationError", (err) => {
        pushDebug.lastError = "FCM registration error: " + JSON.stringify(err);
        console.error("[push] Registration error:", err);
    });

    // Foreground notifications: the OS won't show them automatically, so we
    // could show an in-app toast here if desired. For now just note that one
    // arrived — the payload carries room/sender/message metadata and must
    // not reach the console.
    PushNotifications.addListener("pushNotificationReceived", () => {
        console.log("[push] Foreground notification received");
    });

    // User tapped a notification
    PushNotifications.addListener(
        "pushNotificationActionPerformed",
        (action) => {
            const roomId = action.notification.data?.room_id;
            // event_id_only FCM data carries the event; thread it so the tap
            // jumps to the exact message, not just the room.
            const eventId = action.notification.data?.event_id;
            if (roomId) {
                // Navigate to the room (switching space if needed).
                navigateToRoom(roomId, eventId);
            }
        },
    );

    // Register with FCM last — triggers the 'registration' event with the
    // token. Throws if Firebase isn't configured (caught in initPush).
    await PushNotifications.register();
}

/**
 * The push gateway sends `default_payload` as the APNs payload base for iOS.
 * The notification service extension only runs for
 * a visible alert with mutable-content, so the pusher carries a placeholder
 * alert that the extension replaces with the real sender and text.
 * Kept for web push parity (same payload shape).
 */
function apnsPayload<T extends object>(
    tagPayload: T,
): T | Record<string, unknown> {
    // Not used on Android, but kept for webPush.ts compatibility.
    return tagPayload;
}

async function registerPusher(
    matrixClient: import("matrix-js-sdk").MatrixClient,
    pushkey: string,
    gatewayUrl: string,
): Promise<void> {
    const data = {
        url: gatewayUrl,
        format: "event_id_only",
        ...apnsPayload(
            pushTagPayload(ensurePushTag(matrixClient.getUserId() || "")),
        ),
    };
    await registerPusherCustom(matrixClient, APP_ID, pushkey, data, gatewayUrl);
}

async function registerPusherCustom(
    matrixClient: import("matrix-js-sdk").MatrixClient,
    appId: string,
    pushkey: string,
    data: Record<string, unknown>,
    gatewayUrl: string,
): Promise<void> {
    const deviceId = matrixClient.getDeviceId();
    const userId = matrixClient.getUserId();
    if (!deviceId || !userId) return;

    const dataSig = JSON.stringify(data);
    if (
        pushkey === registeredPushkey &&
        gatewayUrl === registeredGateway &&
        appId === registeredAppId &&
        dataSig === registeredDataSig
    ) {
        return;
    }

    try {
        await (matrixClient as any).setPusher({
            kind: "http",
            app_id: appId,
            app_display_name: "Quark",
            device_display_name: `${DEVICE_LABEL} (${deviceId})`,
            pushkey,
            lang: navigator.language || "en",
            data,
            append: true,
        });
        registeredPushkey = pushkey;
        registeredGateway = gatewayUrl;
        registeredAppId = appId;
        registeredDataSig = dataSig;
        pushDebug.pusherRegistered = true;
        console.log("[push] Pusher registered");

        await removeStaleDevicePushersCustom(
            matrixClient,
            deviceId,
            [appId],
            pushkey,
            appId,
        );

        try {
            const status = await verifyPushGateways(matrixClient);
            if (status.status === "mismatch") {
                const warning = `Push gateway mismatch: the homeserver routes this device's pushes to ${status.mismatchedUrls.join(
                    ", ",
                )} instead of ${gatewayUrl}`;
                pushDebug.gatewayWarning = warning;
                console.warn("[push] " + warning);
            } else {
                pushDebug.gatewayWarning = null;
            }
        } catch {
            /* verification is best-effort */
        }
    } catch (err) {
        pushDebug.pusherRegistered = false;
        pushDebug.lastError = "Failed to register pusher: " + String(err);
        console.error("[push] Failed to register pusher:", err);
    }
}

async function removeStaleDevicePushersCustom(
    matrixClient: import("matrix-js-sdk").MatrixClient,
    deviceId: string,
    appIds: string[],
    keepPushkey: string | null,
    keepAppId?: string,
): Promise<void> {
    try {
        const res = await (matrixClient as any).getPushers();
        const appSet = new Set(appIds);
        for (const p of (res?.pushers ?? []) as any[]) {
            if (
                appSet.has(p.app_id) &&
                p.device_display_name === `${DEVICE_LABEL} (${deviceId})` &&
                typeof p.pushkey === "string" &&
                p.pushkey
            ) {
                const matchesKeep =
                    p.pushkey === keepPushkey &&
                    (!keepAppId || p.app_id === keepAppId);
                if (!matchesKeep) {
                    await deletePusherCustom(
                        matrixClient,
                        p.app_id,
                        p.pushkey,
                    ).catch(() => {});
                }
            }
        }
    } catch {
        /* best-effort */
    }
}

function deletePusherCustom(
    matrixClient: import("matrix-js-sdk").MatrixClient,
    appId: string,
    pushkey: string,
): Promise<unknown> {
    return (matrixClient as any).setPusher({
        kind: null,
        app_id: appId,
        pushkey,
        app_display_name: "",
        device_display_name: "",
        lang: "en",
        data: {},
    });
}

async function deleteRegisteredPusher(
    matrixClient: import("matrix-js-sdk").MatrixClient,
): Promise<void> {
    if (!registeredPushkey) return;
    try {
        await deletePusherCustom(
            matrixClient,
            registeredAppId || APP_ID,
            registeredPushkey,
        );
        registeredPushkey = null;
        registeredGateway = null;
        registeredAppId = null;
        registeredDataSig = null;
        pushDebug.pusherRegistered = false;
    } catch {
        /* ignore */
    }
}

/** Stop the FCM transport; the homeserver is left alone. */
async function stopTransport(): Promise<void> {
    await PushNotifications.removeAllListeners().catch(() => {});
    pushInitialised = false;
}

/**
 * Check the native notification permission without prompting.
 */
export async function checkNativeNotificationPermission(): Promise<NotificationPermission> {
    try {
        const p = await PushNotifications.checkPermissions();
        return p.receive === "granted"
            ? "granted"
            : p.receive === "denied"
              ? "denied"
              : "default";
    } catch {
        return "default";
    }
}

/**
 * Settings → Notifications → re-run push init after permission grant.
 * Called from NotificationSettings when user grants permission.
 */
export async function requestNativeNotificationPermission(
    matrixClient: import("matrix-js-sdk").MatrixClient | null,
): Promise<NotificationPermission> {
    let receive: string;
    try {
        receive = (await PushNotifications.requestPermissions()).receive;
    } catch {
        return "default";
    }
    pushDebug.permission = receive;
    if (receive === "granted" && matrixClient) {
        pushInitialised = false;
        await initPush(matrixClient);
    }
    return receive === "granted"
        ? "granted"
        : receive === "denied"
          ? "denied"
          : "default";
}

export async function unregisterPush(
    matrixClient: import("matrix-js-sdk").MatrixClient,
): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    const deviceId = matrixClient.getDeviceId();
    if (!deviceId) return;

    await deleteRegisteredPusher(matrixClient);
    await stopTransport();
}

/**
 * Take every delivered Android notification down.
 *
 * On Android the notifications the user actually sees are posted by
 * MatrixMessagingService (native Java), so none of the page's own close
 * machinery can reach them — nothing in src/ could take a native notification
 * down before this. Capacitor's implementation is NotificationManager
 * .cancelAll(), which covers exactly those.
 *
 * Deliberately separate from unregisterPush: that one returns early when the
 * device id is missing, which has nothing to do with whether there are
 * notifications on screen.
 *
 * Synchronous and fire-and-forget on purpose: this is registered as a
 * notification surface, and the registry's try/catch cannot catch a rejected
 * promise — hence the .catch() here — while an awaited teardown call could
 * hang the way out of a session.
 */
export function clearDeliveredNativeNotifications(): void {
    if (!Capacitor.isNativePlatform()) return;
    PushNotifications.removeAllDeliveredNotifications().catch(() => {});
}

/**
 * Take down `userId`'s Android notifications of rooms that have been read
 * (here or on another device). MatrixMessagingService posts one per account
 * and room (nativeNotificationId.ts); a server that sends no "clear" push
 * would otherwise leave them up after the messages were read. Another
 * account's notification for the same room stays up.
 */
export async function dismissNativeRoomNotifications(
    userId: string | null,
    roomIds: readonly string[],
): Promise<void> {
    if (!Capacitor.isNativePlatform() || roomIds.length === 0) return;
    try {
        const wanted = new Set(
            roomIds.flatMap((r) =>
                nativeNotificationIds(userId, r).map((id) => String(id)),
            ),
        );
        const { notifications } =
            await PushNotifications.getDeliveredNotifications();
        const hits = notifications.filter((n) => wanted.has(String(n.id)));
        if (hits.length > 0)
            await PushNotifications.removeDeliveredNotifications({
                notifications: hits,
            });
    } catch {
        /* best effort: a stale notification is not worth an error */
    }
}

export interface RegisteredPusher {
    app_id: string;
    app_display_name?: string;
    device_display_name?: string;
    /** The gateway URL the homeserver will POST to (data.url). */
    url?: string;
    /** First/last few chars of the pushkey (FCM token) for identification. */
    pushkeyPreview: string;
}

/**
 * Ask the homeserver which pushers it has registered for this account. This is
 * the source of truth for "did we tell the homeserver about our gateway URL?".
 */
export async function fetchRegisteredPushers(
    matrixClient: import("matrix-js-sdk").MatrixClient,
): Promise<RegisteredPusher[]> {
    const res = await (matrixClient as any).getPushers();
    const pushers = (res?.pushers ?? []) as any[];
    return pushers.map((p) => {
        const key: string = p.pushkey ?? "";
        const preview =
            key.length > 16 ? `${key.slice(0, 8)}…${key.slice(-6)}` : key;
        return {
            app_id: p.app_id,
            app_display_name: p.app_display_name,
            device_display_name: p.device_display_name,
            url: p.data?.url,
            pushkeyPreview: preview,
        };
    });
}

/**
 * Re-fetch this account's pushers and verify they route to our configured
 * gateway, covering both the FCM (Android) and webpush (browser) app ids
 * (SEC-L4). Used by Settings to show whether the homeserver honoured the
 * gateway URL we asked for. Never throws: a read failure yields a "none"
 * verdict so the caller can treat it as "nothing to report".
 */
export async function verifyPushGateways(
    matrixClient: import("matrix-js-sdk").MatrixClient,
): Promise<PusherGatewayStatus> {
    try {
        const res = await (matrixClient as any).getPushers();
        const pushers = ((res?.pushers ?? []) as any[]).map((p) => ({
            app_id: p.app_id as string,
            url: p.data?.url as string | undefined,
            format: p.data?.format as string | undefined,
            default_payload: p.data?.default_payload as unknown,
            device_display_name: p.device_display_name as string | undefined,
            pushkey: typeof p.pushkey === "string" ? p.pushkey : "",
        }));
        const appIds = [APP_ID];
        const ourPushers = pushers.filter((p) => p.app_id === APP_ID);
        const native = checkPusherGateway(
            PUSH_GATEWAY_URL,
            appIds,
            ourPushers,
            null,
            false,
        );
        // Web pushers go through their own gateway: a self-hosted deployment
        // sets it in config.json. First in the merge on the web, so the
        // expected URL is the one this app uses.
        const web = checkPusherGateway(
            webPushGatewayUrl(),
            [webPushAppId()],
            ourPushers,
            null,
            false,
        );
        return Capacitor.isNativePlatform()
            ? mergeGatewayStatus(native, web)
            : mergeGatewayStatus(web, native);
    } catch {
        return {
            status: "none",
            ours: 0,
            expectedUrl: activePushGatewayUrl(),
            mismatchedUrls: [],
        };
    }
}

export interface GatewayHealth {
    reachable: boolean;
    status: number | null;
    detail: string;
}

/**
 * Probe the Cloudflare Worker gateway. The Worker exposes GET /health (200 when
 * the app/FCM config loaded). We derive the base URL from the configured
 * notify endpoint.
 */
export async function checkGatewayHealth(): Promise<GatewayHealth> {
    let healthUrl: string;
    try {
        const u = new URL(activePushGatewayUrl());
        healthUrl = `${u.origin}/health`;
    } catch {
        return {
            reachable: false,
            status: null,
            detail: "Invalid gateway URL",
        };
    }
    try {
        const res = await fetch(healthUrl, { method: "GET" });
        let body = "";
        try {
            body = (await res.text()).slice(0, 200);
        } catch {
            /* ignore */
        }
        return {
            reachable: res.ok,
            status: res.status,
            detail: res.ok
                ? body || "OK"
                : `HTTP ${res.status}${body ? `: ${body}` : ""}`,
        };
    } catch (err) {
        // The Worker sends no CORS headers, so from a page origin the readable
        // fetch above always throws even though the gateway answered 200. An
        // opaque no-cors request still resolves when the server responded and
        // rejects only on a real network failure, so it tells the two apart
        // (the status itself stays hidden).
        try {
            await fetch(healthUrl, { method: "GET", mode: "no-cors" });
            return {
                reachable: true,
                status: null,
                detail: "Reachable (status hidden: the gateway sends no CORS headers)",
            };
        } catch {
            /* fall through: genuinely unreachable */
        }
        return {
            reachable: false,
            status: null,
            detail:
                "Unreachable: " +
                (err instanceof Error ? err.message : String(err)),
        };
    }
}

/** The gateway notify endpoint this app's pushes go through: the web build's
 *  can be set by the deployment's config.json. */
export function activePushGatewayUrl(): string {
    return Capacitor.isNativePlatform()
        ? PUSH_GATEWAY_URL
        : webPushGatewayUrl();
}

/** The app_id this app registers its pusher under. */
export function activePushAppId(): string {
    return Capacitor.isNativePlatform() ? APP_ID : webPushAppId();
}
