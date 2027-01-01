/**
 * Matrix push gateway running as a Cloudflare Worker: FCM HTTP v1 for the
 * Android app and Web Push (VAPID / RFC 8291) for the PWA. Replaces Sygnal.
 *
 * The Gateway API notify endpoint is unauthenticated by design, so the Worker
 * fails closed unless PUSH_ALLOWED_IPS or PUSH_TOKEN is configured.
 */

export const PUSH_NOTIFY_PATH = "/_matrix/push/v1/notify";
export const PUSH_HEALTH_PATH = "/health";
export const DEFAULT_FCM_APP_ID = "com.fatihertem.quark";
export const DEFAULT_WEBPUSH_APP_ID = "com.fatihertem.quark.webpush";

export const MAX_REQUEST_BYTES = 128 * 1024;
// One FCM token exchange plus 49 push sends fit the 50-subrequest free limit.
const MAX_DEVICES = 49;
const MAX_FCM_DATA_BYTES = 3800;
const MAX_WEB_PUSH_PAYLOAD_BYTES = 3800;
const MAX_FIELD_BYTES = 1024;
const MAX_BODY_CHARS = 1000;
const MAX_CIPHERTEXT_CHARS = 2000;
const WEB_PUSH_TTL = 900;
const FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const FCM_TOKEN_URI = "https://oauth2.googleapis.com/token";

const DEFAULT_ALLOWED_ENDPOINT_HOSTS = [
    "fcm.googleapis.com",
    "updates.push.services.mozilla.com",
    "web.push.apple.com",
    ".notify.windows.com",
];

export interface PushGatewayEnv {
    FCM_APP_ID?: string;
    WEBPUSH_APP_ID?: string;
    FCM_SERVICE_ACCOUNT_JSON?: string;
    VAPID_PRIVATE_KEY?: string;
    VAPID_CONTACT_EMAIL?: string;
    PUSH_ALLOWED_IPS?: string;
    PUSH_TOKEN?: string;
    PUSH_ALLOWED_ENDPOINT_HOSTS?: string;
    PUSH_RATE_LIMITER?: {
        limit(options: { key: string }): Promise<{ success: boolean }>;
    };
}

export interface PushGatewayDeps {
    fetchFn?: typeof fetch;
    now?: number;
}

export interface ParsedDevice {
    appId: string;
    pushkey: string;
    data: Record<string, unknown> | null;
}

export interface ParsedNotification {
    roomId: string | null;
    roomName: string | null;
    roomAlias: string | null;
    membership: string | null;
    eventId: string | null;
    sender: string | null;
    senderDisplayName: string | null;
    type: string | null;
    prio: string | null;
    userIsTarget: boolean;
    content: Record<string, unknown> | null;
    unread: number | null;
    missedCalls: number | null;
    devices: ParsedDevice[];
}

export class PushGatewayConfigError extends Error {}
export class PushGatewayUpstreamError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeKey(key: string): boolean {
    return key !== "__proto__" && key !== "constructor" && key !== "prototype";
}

function text(value: unknown): string | null {
    return typeof value === "string" ? value : null;
}

function count(value: unknown): number | null {
    return typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value >= 0
        ? value
        : null;
}

/** Parse the Matrix Push Gateway `{"notification": {...}}` payload. */
export function parseNotificationPayload(
    raw: unknown,
): ParsedNotification | null {
    if (!isRecord(raw) || !isRecord(raw.notification)) return null;
    const n = raw.notification;
    if (!Array.isArray(n.devices) || n.devices.length > MAX_DEVICES)
        return null;
    const devices: ParsedDevice[] = [];
    for (const d of n.devices) {
        if (!isRecord(d)) return null;
        if (typeof d.app_id !== "string" || typeof d.pushkey !== "string")
            return null;
        devices.push({
            appId: d.app_id,
            pushkey: d.pushkey,
            data: isRecord(d.data) ? d.data : null,
        });
    }
    const counts = isRecord(n.counts) ? n.counts : null;
    return {
        roomId: text(n.room_id),
        roomName: text(n.room_name),
        roomAlias: text(n.room_alias),
        membership: text(n.membership),
        eventId: text(n.event_id),
        sender: text(n.sender),
        senderDisplayName: text(n.sender_display_name),
        type: text(n.type),
        prio: text(n.prio),
        userIsTarget: n.user_is_target === true,
        content: isRecord(n.content) ? n.content : null,
        unread: counts ? count(counts.unread) : null,
        missedCalls: counts ? count(counts.missed_calls) : null,
        devices,
    };
}

/** Truncate a string to at most maxBytes UTF-8 bytes without splitting a char. */
export function truncateUtf8(value: string, maxBytes: number): string {
    const enc = new TextEncoder();
    const bytes = enc.encode(value);
    if (bytes.byteLength <= maxBytes) return value;
    let end = maxBytes;
    while (end > 0 && (bytes[end] & 0xc0) === 0x80) end--;
    return new TextDecoder().decode(bytes.subarray(0, end));
}

function defaultPayload(
    device: ParsedDevice,
): { ok: true; value: Record<string, unknown> } | { ok: false } {
    if (!device.data || device.data.default_payload === undefined)
        return { ok: true, value: {} };
    if (!isRecord(device.data.default_payload)) return { ok: false };
    return { ok: true, value: device.data.default_payload };
}

/**
 * Build the FCM HTTP v1 data payload, matching what the Worker's FCM handler
 * sends to this client: string map with event_id / room_id / unread / tag.
 */
export function buildFcmMessageData(
    n: ParsedNotification,
    device: ParsedDevice,
):
    | { kind: "send"; data: Record<string, string>; priority: string }
    | { kind: "ignore" }
    | { kind: "reject" } {
    const dp = defaultPayload(device);
    if (!dp.ok) return { kind: "reject" };

    const data: Record<string, string> = {};
    for (const [key, value] of Object.entries(dp.value)) {
        if (!safeKey(key)) continue;
        if (
            typeof value === "string" ||
            typeof value === "number" ||
            typeof value === "boolean"
        ) {
            data[key] = truncateUtf8(String(value), MAX_FIELD_BYTES);
        }
    }

    const fields: Array<[string, string | null]> = [
        ["event_id", n.eventId],
        ["type", n.type],
        ["sender", n.sender],
        ["room_name", n.roomName],
        ["room_alias", n.roomAlias],
        ["membership", n.membership],
        ["sender_display_name", n.senderDisplayName],
        ["room_id", n.roomId],
    ];
    for (const [key, value] of fields) {
        if (value !== null) data[key] = truncateUtf8(value, MAX_FIELD_BYTES);
    }
    if (n.content) {
        for (const [key, value] of Object.entries(n.content)) {
            if (!safeKey(key) || typeof value !== "string") continue;
            data["content_" + key] = truncateUtf8(value, MAX_FIELD_BYTES);
        }
    }

    const priority = n.prio === "low" ? "normal" : "high";
    data.prio = priority;
    if (n.unread !== null) data.unread = String(n.unread);
    if (n.missedCalls !== null) data.missed_calls = String(n.missedCalls);

    if (
        !data.room_id &&
        !data.event_id &&
        !("unread" in data) &&
        !("missed_calls" in data)
    ) {
        return { kind: "ignore" };
    }

    trimFcmData(data);
    return { kind: "send", data, priority };
}

function trimFcmData(data: Record<string, string>): void {
    const size = () =>
        new TextEncoder().encode(JSON.stringify(data)).byteLength;
    const protectedKeys = new Set([
        "room_id",
        "event_id",
        "unread",
        "missed_calls",
        "quark_tag",
        "quark_account",
        "prio",
    ]);
    while (size() > MAX_FCM_DATA_BYTES) {
        let dropKey: string | null = null;
        let longestKey: string | null = null;
        for (const [key, value] of Object.entries(data)) {
            if (key.startsWith("content_")) {
                dropKey = key;
                break;
            }
            if (!protectedKeys.has(key)) {
                if (
                    longestKey === null ||
                    data[longestKey].length < value.length
                ) {
                    longestKey = key;
                }
            }
        }
        const victim = dropKey ?? longestKey;
        if (victim === null) {
            const keys = Object.keys(data).filter(
                (key) => key !== "prio" && data[key].length > 32,
            );
            if (keys.length === 0) break;
            keys.sort((a, b) => data[b].length - data[a].length);
            const key = keys[0];
            data[key] = truncateUtf8(
                data[key],
                Math.max(32, Math.floor(data[key].length / 2)),
            );
            continue;
        }
        delete data[victim];
    }
}

/** Build the JSON sent to the browser's Web Push subscription. */
export function buildWebPushPayload(
    n: ParsedNotification,
    device: ParsedDevice,
): Record<string, unknown> {
    const payload: Record<string, unknown> = {};
    const dp = defaultPayload(device);
    if (dp.ok) {
        for (const [key, value] of Object.entries(dp.value)) {
            if (!safeKey(key)) continue;
            if (
                typeof value === "string" ||
                typeof value === "number" ||
                typeof value === "boolean"
            ) {
                payload[key] =
                    typeof value === "string"
                        ? truncateUtf8(value, MAX_FIELD_BYTES)
                        : value;
            }
        }
    }

    const fields: Array<[string, string | null]> = [
        ["room_id", n.roomId],
        ["room_name", n.roomName],
        ["room_alias", n.roomAlias],
        ["membership", n.membership],
        ["event_id", n.eventId],
        ["sender", n.sender],
        ["sender_display_name", n.senderDisplayName],
        ["type", n.type],
    ];
    for (const [key, value] of fields) {
        if (value) payload[key] = truncateUtf8(value, MAX_FIELD_BYTES);
    }
    if (n.userIsTarget) payload.user_is_target = true;
    if (n.unread !== null) payload.unread = n.unread;
    if (n.missedCalls !== null) payload.missed_calls = n.missedCalls;

    if (n.content) {
        const content: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(n.content)) {
            if (!safeKey(key) || key === "formatted_body") continue;
            if (key === "body" && typeof value === "string") {
                content[key] =
                    value.length > MAX_BODY_CHARS
                        ? value.slice(0, MAX_BODY_CHARS - 1) + "…"
                        : value;
            } else if (key === "ciphertext" && typeof value === "string") {
                if (value.length <= MAX_CIPHERTEXT_CHARS) content[key] = value;
            } else if (
                typeof value === "string" ||
                typeof value === "number" ||
                typeof value === "boolean" ||
                value === null ||
                Array.isArray(value) ||
                isRecord(value)
            ) {
                content[key] = value;
            }
        }
        if (Object.keys(content).length > 0) payload.content = content;
    }
    return payload;
}

export function serializeWebPushPayload(
    payload: Record<string, unknown>,
): Uint8Array | null {
    const enc = new TextEncoder();
    const trimmed = { ...payload };
    const size = () => enc.encode(JSON.stringify(trimmed)).byteLength;
    if (size() <= MAX_WEB_PUSH_PAYLOAD_BYTES) {
        return enc.encode(JSON.stringify(trimmed));
    }

    for (const key of [
        "content",
        "room_name",
        "room_alias",
        "sender_display_name",
        "membership",
        "sender",
        "type",
    ]) {
        delete trimmed[key];
    }
    const essential = new Set([
        "room_id",
        "event_id",
        "unread",
        "missed_calls",
        "quark_tag",
        "quark_account",
        "user_is_target",
    ]);
    while (size() > MAX_WEB_PUSH_PAYLOAD_BYTES) {
        let victim: string | null = null;
        let victimSize = -1;
        for (const key of Object.keys(trimmed)) {
            if (essential.has(key)) continue;
            const keySize = enc.encode(JSON.stringify(trimmed[key])).byteLength;
            if (keySize > victimSize) {
                victim = key;
                victimSize = keySize;
            }
        }
        if (victim === null) break;
        delete trimmed[victim];
    }
    if (size() > MAX_WEB_PUSH_PAYLOAD_BYTES) {
        const keys = Object.keys(trimmed)
            .filter(
                (key) =>
                    typeof trimmed[key] === "string" &&
                    (trimmed[key] as string).length > 32,
            )
            .sort(
                (a, b) =>
                    (trimmed[b] as string).length -
                    (trimmed[a] as string).length,
            );
        for (const key of keys) {
            while (
                size() > MAX_WEB_PUSH_PAYLOAD_BYTES &&
                (trimmed[key] as string).length > 32
            ) {
                const current = trimmed[key] as string;
                const next = truncateUtf8(
                    current,
                    Math.max(
                        32,
                        Math.floor(enc.encode(current).byteLength / 2),
                    ),
                );
                if (next === current) break;
                trimmed[key] = next;
            }
            if (size() <= MAX_WEB_PUSH_PAYLOAD_BYTES) break;
        }
    }
    if (size() > MAX_WEB_PUSH_PAYLOAD_BYTES) return null;
    return enc.encode(JSON.stringify(trimmed));
}

function constantTimeEqual(a: string, b: string): boolean {
    let diff = a.length ^ b.length;
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
        const av = i < a.length ? a.charCodeAt(i) : 0;
        const bv = i < b.length ? b.charCodeAt(i) : 0;
        diff |= av ^ bv;
    }
    return diff === 0;
}

export type GatewayAuthResult = "ok" | "forbidden" | "misconfigured";

/** Require an IP allowlist and/or query token; never leave notify open. */
export function authorizeGatewayRequest(
    url: URL,
    clientIp: string | null,
    env: PushGatewayEnv,
): GatewayAuthResult {
    const ips = (env.PUSH_ALLOWED_IPS ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    const token = (env.PUSH_TOKEN ?? "").trim();
    if (ips.length === 0 && !token) return "misconfigured";
    if (ips.length > 0 && (!clientIp || !ips.includes(clientIp))) {
        return "forbidden";
    }
    if (token) {
        const provided = url.searchParams.get("token") ?? "";
        if (!constantTimeEqual(provided, token)) return "forbidden";
    }
    return "ok";
}

export function base64UrlEncode(bytes: Uint8Array): string {
    let binary = "";
    for (let i = 0; i < bytes.length; i++)
        binary += String.fromCharCode(bytes[i]);
    return btoa(binary)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

export function base64UrlDecode(value: string): Uint8Array {
    const normalized = value.trim().replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
    const total = parts.reduce((n, p) => n + p.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const part of parts) {
        out.set(part, offset);
        offset += part.length;
    }
    return out;
}

function textBytes(value: string): Uint8Array {
    return new TextEncoder().encode(value);
}

function bytesToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
    return bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
}

function parseEndpointAllowlist(envValue: string | undefined): string[] {
    const extra = (envValue ?? "")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
        .map((s) => {
            if (s.startsWith("*.")) return s.slice(1);
            if (s.startsWith(".")) return s;
            return s;
        });
    return [...DEFAULT_ALLOWED_ENDPOINT_HOSTS, ...extra];
}

function httpsHost(endpoint: string): string | null {
    try {
        const url = new URL(endpoint);
        return url.protocol === "https:" ? url.hostname : null;
    } catch {
        return null;
    }
}

export function isAllowedWebPushEndpoint(
    endpoint: string,
    allowedHostsEnv?: string,
): boolean {
    let url: URL;
    try {
        url = new URL(endpoint);
    } catch {
        return false;
    }
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    if (url.port && url.port !== "443") return false;
    const host = url.hostname.toLowerCase();
    return parseEndpointAllowlist(allowedHostsEnv).some((pattern) =>
        pattern.startsWith(".")
            ? host.endsWith(pattern) && host.length > pattern.length
            : host === pattern,
    );
}

function toPkcs8Der(input: string): Uint8Array {
    const trimmed = input.trim();
    if (trimmed.includes("BEGIN PRIVATE KEY")) {
        const base64 = trimmed
            .replace(/-----BEGIN PRIVATE KEY-----/g, "")
            .replace(/-----END PRIVATE KEY-----/g, "")
            .replace(/\s+/g, "");
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return bytes;
    }
    const raw = base64UrlDecode(trimmed);
    if (raw.length !== 32) {
        throw new Error("VAPID private key must be a 32-byte base64url key");
    }
    const prefix = new Uint8Array([
        0x30, 0x41, 0x02, 0x01, 0x00, 0x30, 0x13, 0x06, 0x07, 0x2a, 0x86, 0x48,
        0xce, 0x3d, 0x02, 0x01, 0x06, 0x08, 0x2a, 0x86, 0x48, 0xce, 0x3d, 0x03,
        0x01, 0x07, 0x04, 0x27, 0x30, 0x25, 0x02, 0x01, 0x01, 0x04, 0x20,
    ]);
    return concatBytes([prefix, raw]);
}

export interface VapidConfig {
    signingKey: CryptoKey;
    publicKey: string;
    subject: string;
}

function normalizeVapidSubject(contact: string): string {
    const value = contact.trim();
    if (!value) throw new Error("VAPID_CONTACT_EMAIL is not set");
    if (/^mailto:/i.test(value) || /^https:\/\//i.test(value)) return value;
    if (/^[^\s@]+@[^\s@]+$/.test(value)) return `mailto:${value}`;
    throw new Error("VAPID_CONTACT_EMAIL is not an email address");
}

export async function loadVapidConfig(
    privateKeyEnv: string,
    contactEmail: string | undefined,
): Promise<VapidConfig> {
    if (!privateKeyEnv || !privateKeyEnv.trim()) {
        throw new Error("VAPID_PRIVATE_KEY is not set");
    }
    const der = toPkcs8Der(privateKeyEnv);
    const signingKey = await crypto.subtle.importKey(
        "pkcs8",
        bytesToArrayBuffer(der),
        { name: "ECDSA", namedCurve: "P-256" },
        true,
        ["sign"],
    );
    const jwk = await crypto.subtle.exportKey("jwk", signingKey);
    if (!jwk.x || !jwk.y) throw new Error("invalid VAPID key");
    const point = concatBytes([
        new Uint8Array([0x04]),
        base64UrlDecode(jwk.x),
        base64UrlDecode(jwk.y),
    ]);
    return {
        signingKey,
        publicKey: base64UrlEncode(point),
        subject: normalizeVapidSubject(contactEmail ?? ""),
    };
}

export async function createVapidAuthorization(
    endpoint: string,
    config: VapidConfig,
    nowMs: number,
): Promise<string> {
    const now = Math.floor(nowMs / 1000);
    const header = base64UrlEncode(
        textBytes(JSON.stringify({ typ: "JWT", alg: "ES256" })),
    );
    const claims = base64UrlEncode(
        textBytes(
            JSON.stringify({
                aud: new URL(endpoint).origin,
                exp: now + 12 * 3600,
                sub: config.subject,
            }),
        ),
    );
    const unsigned = `${header}.${claims}`;
    const signature = await crypto.subtle.sign(
        { name: "ECDSA", hash: "SHA-256" },
        config.signingKey,
        bytesToArrayBuffer(textBytes(unsigned)),
    );
    const jwt = `${unsigned}.${base64UrlEncode(new Uint8Array(signature))}`;
    return `vapid t=${jwt}, k=${config.publicKey}`;
}

async function hkdfSha256(
    ikm: Uint8Array,
    salt: Uint8Array,
    info: Uint8Array,
    bits: number,
): Promise<Uint8Array> {
    const key = await crypto.subtle.importKey(
        "raw",
        bytesToArrayBuffer(ikm),
        "HKDF",
        false,
        ["deriveBits"],
    );
    const derived = await crypto.subtle.deriveBits(
        {
            name: "HKDF",
            hash: "SHA-256",
            salt: bytesToArrayBuffer(salt),
            info: bytesToArrayBuffer(info),
        },
        key,
        bits,
    );
    return new Uint8Array(derived);
}

/** Encrypt a web push payload per RFC 8291 (`aes128gcm`, single record). */
export async function encryptWebPushPayload(
    payload: Uint8Array,
    p256dh: string,
    auth: string,
): Promise<Uint8Array> {
    const uaPublic = base64UrlDecode(p256dh);
    if (uaPublic.length !== 65 || uaPublic[0] !== 0x04) {
        throw new Error("invalid p256dh key");
    }
    const authSecret = base64UrlDecode(auth);
    if (authSecret.length !== 16) throw new Error("invalid auth secret");

    const uaKey = await crypto.subtle.importKey(
        "raw",
        bytesToArrayBuffer(uaPublic),
        { name: "ECDH", namedCurve: "P-256" },
        false,
        [],
    );
    const ephemeral = await crypto.subtle.generateKey(
        { name: "ECDH", namedCurve: "P-256" },
        true,
        ["deriveBits"],
    );
    const asPublic = new Uint8Array(
        await crypto.subtle.exportKey("raw", ephemeral.publicKey),
    );
    const ecdhSecret = new Uint8Array(
        await crypto.subtle.deriveBits(
            { name: "ECDH", public: uaKey },
            ephemeral.privateKey,
            256,
        ),
    );
    const authInfo = concatBytes([
        textBytes("WebPush: info\u0000"),
        uaPublic,
        asPublic,
    ]);
    const ikm = await hkdfSha256(ecdhSecret, authSecret, authInfo, 256);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const cek = await hkdfSha256(
        ikm,
        salt,
        textBytes("Content-Encoding: aes128gcm\u0000"),
        128,
    );
    const nonce = await hkdfSha256(
        ikm,
        salt,
        textBytes("Content-Encoding: nonce\u0000"),
        96,
    );
    const aesKey = await crypto.subtle.importKey(
        "raw",
        bytesToArrayBuffer(cek),
        "AES-GCM",
        false,
        ["encrypt"],
    );
    const plaintext = concatBytes([payload, new Uint8Array([0x02])]);
    const ciphertext = new Uint8Array(
        await crypto.subtle.encrypt(
            { name: "AES-GCM", iv: bytesToArrayBuffer(nonce) },
            aesKey,
            bytesToArrayBuffer(plaintext),
        ),
    );
    const header = new Uint8Array(16 + 4 + 1 + 65);
    header.set(salt, 0);
    new DataView(header.buffer).setUint32(16, 4096, false);
    header[20] = 65;
    header.set(asPublic, 21);
    return concatBytes([header, ciphertext]);
}

export interface FcmServiceAccount {
    clientEmail: string;
    privateKey: string;
    tokenUri: string;
    projectId: string;
}

export function parseFcmServiceAccount(raw: string): FcmServiceAccount {
    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        throw new PushGatewayConfigError(
            "FCM_SERVICE_ACCOUNT_JSON is not JSON",
        );
    }
    if (!isRecord(parsed)) {
        throw new PushGatewayConfigError("FCM_SERVICE_ACCOUNT_JSON is invalid");
    }
    const clientEmail = text(parsed.client_email);
    const privateKey = text(parsed.private_key);
    const projectId = text(parsed.project_id);
    const tokenUri = text(parsed.token_uri) || FCM_TOKEN_URI;
    if (!clientEmail || !privateKey || !projectId) {
        throw new PushGatewayConfigError(
            "FCM_SERVICE_ACCOUNT_JSON lacks client_email, private_key or project_id",
        );
    }
    let tokenUrl: URL;
    try {
        tokenUrl = new URL(tokenUri);
    } catch {
        throw new PushGatewayConfigError("invalid FCM token_uri");
    }
    if (tokenUrl.protocol !== "https:") {
        throw new PushGatewayConfigError("FCM token_uri must be https");
    }
    return {
        clientEmail,
        privateKey,
        tokenUri: tokenUrl.href,
        projectId,
    };
}

function pemToDer(pem: string): Uint8Array {
    const base64 = pem
        .replace(/-----BEGIN PRIVATE KEY-----/g, "")
        .replace(/-----END PRIVATE KEY-----/g, "")
        .replace(/\s+/g, "");
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

let fcmTokenCache: {
    key: string;
    token: string;
    expiresAt: number;
} | null = null;

export function clearPushGatewayCaches(): void {
    fcmTokenCache = null;
}

export async function createServiceAccountJwt(
    account: FcmServiceAccount,
    nowMs: number,
): Promise<string> {
    const key = await crypto.subtle.importKey(
        "pkcs8",
        bytesToArrayBuffer(pemToDer(account.privateKey)),
        { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
        false,
        ["sign"],
    );
    const now = Math.floor(nowMs / 1000);
    const header = base64UrlEncode(
        textBytes(JSON.stringify({ alg: "RS256", typ: "JWT" })),
    );
    const claims = base64UrlEncode(
        textBytes(
            JSON.stringify({
                iss: account.clientEmail,
                scope: FCM_SCOPE,
                aud: account.tokenUri,
                iat: now,
                exp: now + 3600,
            }),
        ),
    );
    const unsigned = `${header}.${claims}`;
    const signature = await crypto.subtle.sign(
        "RSASSA-PKCS1-v1_5",
        key,
        bytesToArrayBuffer(textBytes(unsigned)),
    );
    return `${unsigned}.${base64UrlEncode(new Uint8Array(signature))}`;
}

async function getFcmAccessToken(
    account: FcmServiceAccount,
    fetchFn: typeof fetch,
    nowMs: number,
): Promise<string> {
    const cacheKey = `${account.clientEmail}|${account.projectId}|${account.tokenUri}`;
    if (
        fcmTokenCache &&
        fcmTokenCache.key === cacheKey &&
        fcmTokenCache.expiresAt > nowMs + 30_000
    ) {
        return fcmTokenCache.token;
    }
    const assertion = await createServiceAccountJwt(account, nowMs);
    let res: Response;
    try {
        res = await fetchFn(account.tokenUri, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
                assertion,
            }).toString(),
            redirect: "manual",
        });
    } catch {
        throw new PushGatewayUpstreamError("FCM token request failed");
    }
    if (!res.ok) {
        throw new PushGatewayUpstreamError(
            `FCM token endpoint returned ${res.status}`,
        );
    }
    let body: unknown;
    try {
        body = await res.json();
    } catch {
        throw new PushGatewayUpstreamError("FCM token response is not JSON");
    }
    if (!isRecord(body) || typeof body.access_token !== "string") {
        throw new PushGatewayUpstreamError(
            "FCM token response lacks access_token",
        );
    }
    const expiresIn =
        typeof body.expires_in === "number" ? body.expires_in : 3600;
    fcmTokenCache = {
        key: cacheKey,
        token: body.access_token,
        expiresAt: nowMs + Math.max(0, expiresIn - 60) * 1000,
    };
    return body.access_token;
}

type SendOutcome = "ok" | "reject" | "retry" | "drop";

/** Only these can succeed on a later attempt; other errors would recur. */
function failureOutcome(status: number): SendOutcome {
    return status >= 500 || [401, 403, 408, 429].includes(status)
        ? "retry"
        : "drop";
}

async function sendFcm(
    account: FcmServiceAccount,
    accessToken: string,
    device: ParsedDevice,
    data: Record<string, string>,
    priority: string,
    fetchFn: typeof fetch,
): Promise<SendOutcome> {
    const url = `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(
        account.projectId,
    )}/messages:send`;
    let res: Response;
    try {
        res = await fetchFn(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                message: {
                    token: device.pushkey,
                    data,
                    android: { priority },
                },
            }),
            redirect: "manual",
        });
    } catch {
        console.error("[push-gateway] FCM send failed: network error");
        return "retry";
    }
    if (res.ok) return "ok";
    if (res.status === 401) {
        fcmTokenCache = null;
        throw new PushGatewayUpstreamError("FCM rejected the access token");
    }
    if (res.status === 404) return "reject";
    let errorCode: string | null = null;
    let errorStatus: string | null = null;
    try {
        const body = await res.json();
        if (isRecord(body) && isRecord(body.error)) {
            errorStatus = text(body.error.status);
            if (Array.isArray(body.error.details)) {
                for (const detail of body.error.details) {
                    if (
                        isRecord(detail) &&
                        typeof detail.errorCode === "string"
                    ) {
                        errorCode = detail.errorCode;
                        break;
                    }
                }
            }
        }
    } catch {
        /* response body is not required for the remaining checks */
    }
    if (
        errorCode === "UNREGISTERED" ||
        errorCode === "SENDER_ID_MISMATCH" ||
        errorStatus === "NOT_FOUND"
    ) {
        return "reject";
    }
    console.error(
        "[push-gateway] FCM send failed: %s %s",
        res.status,
        errorCode ?? errorStatus ?? "",
    );
    return failureOutcome(res.status);
}

async function sendWebPush(
    device: ParsedDevice,
    payload: Uint8Array,
    vapid: VapidConfig,
    nowMs: number,
    priority: string,
    allowedHostsEnv: string | undefined,
    fetchFn: typeof fetch,
): Promise<SendOutcome> {
    if (!device.data) return "reject";
    const endpoint = text(device.data.endpoint);
    const auth = text(device.data.auth);
    const host = endpoint ? httpsHost(endpoint) : null;
    if (!endpoint || !host || !auth || !device.pushkey) return "reject";
    // Not rejected: the pusher works again once the host is allowlisted.
    if (!isAllowedWebPushEndpoint(endpoint, allowedHostsEnv)) {
        console.error("[push-gateway] push host %s is not allowed", host);
        return "drop";
    }
    let body: Uint8Array;
    let authorization: string;
    try {
        body = await encryptWebPushPayload(payload, device.pushkey, auth);
        authorization = await createVapidAuthorization(endpoint, vapid, nowMs);
    } catch {
        return "reject";
    }
    let res: Response;
    try {
        res = await fetchFn(endpoint, {
            method: "POST",
            headers: {
                Authorization: authorization,
                "Content-Encoding": "aes128gcm",
                "Content-Type": "application/octet-stream",
                TTL: String(WEB_PUSH_TTL),
                Urgency: priority === "normal" ? "low" : "normal",
            },
            body: body as unknown as BodyInit,
            redirect: "manual",
        });
    } catch {
        console.error("[push-gateway] Web Push to %s: network error", host);
        return "retry";
    }
    if (res.status === 404 || res.status === 410) return "reject";
    if (res.ok) return "ok";
    console.error("[push-gateway] Web Push to %s: %s", host, res.status);
    return failureOutcome(res.status);
}

function jsonResponse(status: number, body: unknown, headers?: HeadersInit) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            ...(headers ?? {}),
        },
    });
}

async function rateLimitResponse(
    request: Request,
    env: PushGatewayEnv,
): Promise<Response | null> {
    if (!env.PUSH_RATE_LIMITER) return null;
    const key = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const { success } = await env.PUSH_RATE_LIMITER.limit({ key });
    return success ? null : jsonResponse(429, { error: "rate limited" });
}

/** Read the body, giving up as soon as it passes the size limit. */
async function readBody(request: Request): Promise<string | null> {
    if (Number(request.headers.get("Content-Length")) > MAX_REQUEST_BYTES)
        return null;
    const reader = request.body?.getReader();
    if (!reader) return "";
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_REQUEST_BYTES) {
            await reader.cancel();
            return null;
        }
        chunks.push(value);
    }
    return new TextDecoder().decode(concatBytes(chunks));
}

/** 200 only when notify could deliver: access is set and the keys load. */
async function gatewayHealth(url: URL, env: PushGatewayEnv): Promise<Response> {
    const fcm = env.FCM_SERVICE_ACCOUNT_JSON?.trim();
    const vapid = env.VAPID_PRIVATE_KEY?.trim();
    let ok =
        authorizeGatewayRequest(url, null, env) !== "misconfigured" &&
        Boolean(fcm || vapid);
    try {
        if (fcm) {
            const account = parseFcmServiceAccount(fcm);
            await createServiceAccountJwt(account, Date.now());
        }
        if (vapid) await loadVapidConfig(vapid, env.VAPID_CONTACT_EMAIL);
    } catch (err) {
        console.error(
            "[push-gateway] health: %s",
            err instanceof Error ? err.message : "invalid key",
        );
        ok = false;
    }
    // The Android app reads this cross-origin.
    return jsonResponse(
        ok ? 200 : 503,
        { ok },
        { "Access-Control-Allow-Origin": "*" },
    );
}

/** Handle one `/_matrix/push/v1/notify` or `/health` request. */
export async function handlePushGateway(
    request: Request,
    env: PushGatewayEnv,
    deps: PushGatewayDeps = {},
): Promise<Response> {
    const fetchFn =
        deps.fetchFn ??
        ((input: RequestInfo | URL, init?: RequestInit) => fetch(input, init));
    const now = deps.now ?? Date.now();
    let url: URL;
    try {
        url = new URL(request.url);
    } catch {
        return jsonResponse(400, { error: "invalid request URL" });
    }
    if (url.pathname === PUSH_HEALTH_PATH) {
        if (request.method !== "GET") {
            return jsonResponse(
                405,
                { error: "method not allowed" },
                { Allow: "GET" },
            );
        }
        const limited = await rateLimitResponse(request, env);
        if (limited) return limited;
        return gatewayHealth(url, env);
    }
    if (url.pathname !== PUSH_NOTIFY_PATH) {
        return jsonResponse(404, { error: "not found" });
    }
    if (request.method !== "POST") {
        return jsonResponse(
            405,
            { error: "method not allowed" },
            { Allow: "POST" },
        );
    }

    const auth = authorizeGatewayRequest(
        url,
        request.headers.get("CF-Connecting-IP"),
        env,
    );
    if (auth === "misconfigured") {
        return jsonResponse(503, { error: "push gateway is not configured" });
    }
    if (auth === "forbidden") {
        return jsonResponse(403, { error: "forbidden" });
    }

    const limited = await rateLimitResponse(request, env);
    if (limited) return limited;

    let rawText: string | null;
    try {
        rawText = await readBody(request);
    } catch {
        return jsonResponse(400, { error: "could not read body" });
    }
    if (rawText === null) {
        return jsonResponse(413, { error: "request too large" });
    }
    let raw: unknown;
    try {
        raw = JSON.parse(rawText);
    } catch {
        return jsonResponse(400, { error: "invalid JSON" });
    }
    const notification = parseNotificationPayload(raw);
    if (!notification) {
        return jsonResponse(400, { error: "invalid notification payload" });
    }

    const fcmAppId = env.FCM_APP_ID?.trim() || DEFAULT_FCM_APP_ID;
    const webPushAppId = env.WEBPUSH_APP_ID?.trim() || DEFAULT_WEBPUSH_APP_ID;
    const rejected: string[] = [];
    let retry = false;
    const settle = (device: ParsedDevice, outcome: SendOutcome) => {
        if (outcome === "reject") rejected.push(device.pushkey);
        if (outcome === "retry") retry = true;
    };

    const fcmJobs: Array<{
        device: ParsedDevice;
        data: Record<string, string>;
        priority: string;
    }> = [];
    const webPushJobs: Array<{
        device: ParsedDevice;
        payload: Uint8Array;
        priority: string;
    }> = [];

    for (const device of notification.devices) {
        if (device.appId === fcmAppId) {
            const built = buildFcmMessageData(notification, device);
            if (built.kind === "reject") rejected.push(device.pushkey);
            else if (built.kind === "send") {
                fcmJobs.push({
                    device,
                    data: built.data,
                    priority: built.priority,
                });
            }
        } else if (device.appId === webPushAppId) {
            const payload = buildWebPushPayload(notification, device);
            const bytes = serializeWebPushPayload(payload);
            if (!bytes) {
                rejected.push(device.pushkey);
            } else {
                webPushJobs.push({
                    device,
                    payload: bytes,
                    priority: notification.prio === "low" ? "normal" : "high",
                });
            }
        }
    }

    try {
        if (fcmJobs.length > 0) {
            const rawAccount = env.FCM_SERVICE_ACCOUNT_JSON;
            if (!rawAccount || !rawAccount.trim()) {
                throw new PushGatewayConfigError(
                    "FCM_SERVICE_ACCOUNT_JSON is not set",
                );
            }
            const account = parseFcmServiceAccount(rawAccount);
            const token = await getFcmAccessToken(account, fetchFn, now);
            const outcomes = await Promise.all(
                fcmJobs.map((job) =>
                    sendFcm(
                        account,
                        token,
                        job.device,
                        job.data,
                        job.priority,
                        fetchFn,
                    ),
                ),
            );
            outcomes.forEach((o, i) => settle(fcmJobs[i].device, o));
        }

        if (webPushJobs.length > 0) {
            let vapid: VapidConfig;
            try {
                vapid = await loadVapidConfig(
                    env.VAPID_PRIVATE_KEY ?? "",
                    env.VAPID_CONTACT_EMAIL,
                );
            } catch (err) {
                throw new PushGatewayConfigError(
                    err instanceof Error ? err.message : "invalid VAPID config",
                );
            }
            const outcomes = await Promise.all(
                webPushJobs.map((job) =>
                    sendWebPush(
                        job.device,
                        job.payload,
                        vapid,
                        now,
                        job.priority,
                        env.PUSH_ALLOWED_ENDPOINT_HOSTS,
                        fetchFn,
                    ),
                ),
            );
            outcomes.forEach((o, i) => settle(webPushJobs[i].device, o));
        }
    } catch (err) {
        if (err instanceof PushGatewayConfigError) {
            console.error("[push-gateway] %s", err.message);
            return jsonResponse(503, {
                error: "push gateway is not configured",
            });
        }
        if (err instanceof PushGatewayUpstreamError) {
            console.error("[push-gateway] %s", err.message);
            return jsonResponse(502, {
                error: "push gateway upstream error",
            });
        }
        console.error("[push-gateway] dispatch failed");
        return jsonResponse(500, { error: "push dispatch failed" });
    }

    // A non-2xx answer makes the homeserver send the notification again.
    if (retry) {
        return jsonResponse(502, { error: "push gateway upstream error" });
    }
    return jsonResponse(200, { rejected });
}
