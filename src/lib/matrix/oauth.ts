// Native OAuth 2.0 / OIDC sign-in (Matrix spec "OAuth 2.0 API", MSC3861).
// Used when the homeserver publishes `/_matrix/client/v1/auth_metadata`;
// servers that do not keep using the password and legacy SSO paths.
//
// Flow: discover the provider, register this app once per (homeserver,
// redirect URI) with dynamic client registration, send the user to the
// provider with an authorization-code + PKCE request, and exchange the code
// when the browser comes back. The protocol pieces come from matrix-js-sdk's
// `OAuth2` class; this file owns discovery, the registration cache, the
// pending attempt and the callback checks.
//
// The callback rides the same channels as legacy SSO (see loginRedirect.ts):
//   - web:      this origin, `/?code=…&state=…`
//   - Electron: `<local server>/sso-callback?code=…&state=…` over IPC
//   - Android:  `com.fatihertem.quark:/oauth?code=…&state=…` deep link
//
// The random `state` is the anti-forgery nonce (128 bits). The Matrix scopes
// do not include `openid`, so no ID token is issued and there is no OIDC
// `nonce` claim to check; `state` plus PKCE bind the response to this attempt.
// As with legacy SSO, a callback whose state does not match leaves the pending
// attempt untouched, so a forged or stale link cannot cancel a real sign-in,
// and a URL that was already read is ignored (Android re-delivers its launch
// URL).

import { Capacitor } from "@capacitor/core";
import {
    OAuth2,
    isValidAuthMetadata,
    type ValidatedAuthMetadata,
} from "matrix-js-sdk";
import { auth } from "$lib/stores/auth.svelte";
import {
    NATIVE_SCHEME,
    isElectronWithSso,
    openLoginUrl,
} from "$lib/matrix/loginRedirect";

const PENDING_KEY = "quark_oauth_pending";
const CLIENTS_KEY = "quark_oauth_clients";
/** An attempt older than this is abandoned. */
const PENDING_TTL_MS = 30 * 60 * 1000;
const DISCOVERY_TIMEOUT_MS = 8000;
/** Where the project's public site lives: the `client_uri` off the web. */
const PROJECT_URI = "https://quark.fatihertem.com";
const ANDROID_REDIRECT = `${NATIVE_SCHEME}:/oauth`;

function clearPersistedPendingOAuth(): void {
    if (typeof localStorage === "undefined") return;
    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i);
            if (key === PENDING_KEY || key?.startsWith(`${PENDING_KEY}:`)) {
                localStorage.removeItem(key);
            }
        }
    } catch {
        // Storage may be unavailable.
    }
}

clearPersistedPendingOAuth();

export interface PendingOAuth {
    state: string;
    codeVerifier: string;
    /** Device id baked into the requested scope; the session keeps it. */
    deviceId: string;
    clientId: string;
    issuer: string;
    /** Resolved homeserver base URL the flow started on. */
    baseUrl: string;
    redirectUri: string;
    slidingSync: boolean;
    createdAt: number;
    /** The account that started the attempt, when one is signed in. */
    userId?: string;
}

export type OAuthCallback =
    | { kind: "ok"; code: string; pending: PendingOAuth }
    | {
          kind: "denied";
          error: string;
          description?: string;
          pending: PendingOAuth;
      }
    | { kind: "invalid" };

/** The provider (or this server) refused to register Quark as a client. */
export class OAuthRegistrationRefusedError extends Error {
    /** HTTP status of the refusal; undefined when no HTTP answer came back. */
    readonly status: number | undefined;
    /** RFC 7591 `error` code from the response body. */
    readonly serverError: string | undefined;
    /** RFC 7591 `error_description`, trimmed and capped. */
    readonly serverDescription: string | undefined;
    /** The registration request never reached the server (fetch failed). */
    readonly networkError: boolean;

    constructor(
        options: {
            cause?: unknown;
            status?: number;
            serverError?: string;
            serverDescription?: string;
            networkError?: boolean;
        } = {},
    ) {
        super("OAuth client registration refused", { cause: options.cause });
        this.name = "OAuthRegistrationRefusedError";
        this.status = options.status;
        this.serverError = options.serverError;
        this.serverDescription = options.serverDescription;
        this.networkError = options.networkError ?? false;
    }
}

// ---------------------------------------------------------------- discovery

/**
 * The homeserver's validated OAuth metadata, or null when it does not offer
 * native OAuth (404 / M_UNRECOGNIZED, an invalid document, or an unreachable
 * server). Null is "use the legacy paths", never an error: discovery runs
 * while the user is still typing the address.
 */
export async function discoverOAuthMetadata(
    baseUrl: string,
    fetchFn: typeof fetch = (...args) => fetch(...args),
): Promise<ValidatedAuthMetadata | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DISCOVERY_TIMEOUT_MS);
    try {
        const res = await fetchFn(
            `${baseUrl.replace(/\/$/, "")}/_matrix/client/v1/auth_metadata`,
            { signal: controller.signal },
        );
        if (!res.ok) return null;
        const doc: unknown = await res.json();
        return isValidAuthMetadata(doc) ? doc : null;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

// ------------------------------------------------------ redirect + metadata

export interface RedirectTarget {
    redirectUri: string;
    applicationType: "web" | "native";
    /** `client_uri` for registration; redirect hosts must share its base. */
    clientUri: string;
}

/**
 * Where the provider sends the browser back to, and how that is registered.
 * A https origin is a "web" client on its own site. Everything else is
 * "native": the Android custom scheme (reverse-DNS of `client_uri`'s host,
 * `com.fatihertem.quark` <-> `quark.fatihertem.com`), the Electron loopback server,
 * or an http dev server, which the spec only allows for native clients.
 */
export function redirectTarget(
    loc: { origin: string; protocol: string } = window.location,
): RedirectTarget {
    if (Capacitor.isNativePlatform()) {
        return {
            redirectUri: ANDROID_REDIRECT,
            applicationType: "native",
            clientUri: PROJECT_URI,
        };
    }
    const origin = loc.origin;
    if (isElectronWithSso()) {
        return {
            redirectUri: `${origin}/sso-callback`,
            applicationType: "native",
            clientUri: PROJECT_URI,
        };
    }
    if (loc.protocol === "https:") {
        return {
            redirectUri: `${origin}/`,
            applicationType: "web",
            clientUri: origin,
        };
    }
    return {
        redirectUri: `${origin}/`,
        applicationType: "native",
        clientUri: PROJECT_URI,
    };
}

/**
 * The redirect URI as registered with the provider. A native loopback
 * redirect is registered without its port (RFC 8252 §7.3, MSC2966): the
 * provider then accepts it on any port. tuwunel refuses a loopback
 * registration that names a port, and the Electron server's port can change
 * between runs, so registering it would also tie the client to one port.
 * The authorize and token requests still send the real, ported URI.
 */
export function registeredRedirectUri(redirectUri: string): string {
    let url: URL;
    try {
        url = new URL(redirectUri);
    } catch {
        return redirectUri;
    }
    const loopback =
        url.hostname === "127.0.0.1" ||
        url.hostname === "localhost" ||
        url.hostname === "[::1]";
    if (url.protocol !== "http:" || !loopback || !url.port) return redirectUri;
    url.port = "";
    return url.href;
}

// ----------------------------------------------------- client registration

interface RegisteredClient {
    clientId: string;
    issuer: string;
}

function clientKey(
    baseUrl: string,
    redirectUri: string,
    deviceGrant = false,
): string {
    // The device-code registration is its own client: a provider only lets a
    // client use the grants it registered with.
    return `${baseUrl.replace(/\/$/, "")}|${redirectUri}${deviceGrant ? "|device" : ""}`;
}

function readClients(): Record<string, RegisteredClient> {
    try {
        const raw = localStorage.getItem(CLIENTS_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
            return {};
        const out: Record<string, RegisteredClient> = {};
        for (const [k, v] of Object.entries(parsed)) {
            const c = v as Partial<RegisteredClient> | null;
            if (
                typeof c?.clientId === "string" &&
                c.clientId &&
                typeof c.issuer === "string"
            )
                out[k] = { clientId: c.clientId, issuer: c.issuer };
        }
        return out;
    } catch {
        return {};
    }
}

function writeClients(clients: Record<string, RegisteredClient>): void {
    try {
        localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
    } catch {
        // Storage blocked: the next attempt simply registers again.
    }
}

/** RFC 7591 client metadata Quark sends when registering. */
export interface ClientRegistrationRequest {
    client_name: string;
    client_uri: string;
    application_type: "web" | "native";
    redirect_uris: string[];
    grant_types?: string[];
    response_types?: string[];
    token_endpoint_auth_method?: string;
}

const MAX_DESCRIPTION_CHARS = 300;

/**
 * RFC 7591 dynamic client registration against the provider's registration
 * endpoint. Same request as matrix-js-sdk's `OAuth2.registerClient` (its
 * defaults, and the grant check against `grant_types_supported`), but a
 * refusal keeps the server's `error` and `error_description` so the sign-in
 * screen can say why. Resolves with the client id.
 */
export async function registerOAuthClient(
    metadata: ValidatedAuthMetadata,
    client: ClientRegistrationRequest,
    fetchFn: typeof fetch = (...args) => fetch(...args),
): Promise<string> {
    const supported = metadata.grant_types_supported ?? [];
    const defaultGrants = ["authorization_code", "refresh_token"];
    if (supported.includes("urn:ietf:params:oauth:grant-type:device_code")) {
        defaultGrants.push("urn:ietf:params:oauth:grant-type:device_code");
    }
    const grantTypes = client.grant_types ?? defaultGrants;
    if (grantTypes.some((g) => !supported.includes(g))) {
        console.warn("[oauth] provider does not offer the grants Quark needs", {
            wanted: grantTypes,
            supported,
        });
        throw new OAuthRegistrationRefusedError();
    }
    const body = {
        response_types: ["code"],
        token_endpoint_auth_method: "none",
        ...client,
        grant_types: grantTypes,
    };

    let res: Response;
    try {
        res = await fetchFn(metadata.registration_endpoint, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });
    } catch (cause) {
        console.warn("[oauth] client registration request failed", cause);
        throw new OAuthRegistrationRefusedError({
            cause,
            networkError: true,
        });
    }

    let payload: unknown = null;
    try {
        payload = await res.json();
    } catch {
        payload = null;
    }
    const obj =
        payload && typeof payload === "object" && !Array.isArray(payload)
            ? (payload as Record<string, unknown>)
            : {};
    const serverError =
        typeof obj.error === "string" && obj.error ? obj.error : undefined;
    const serverDescription =
        typeof obj.error_description === "string"
            ? obj.error_description.trim().slice(0, MAX_DESCRIPTION_CHARS) ||
              undefined
            : undefined;

    if (res.status >= 400) {
        console.warn("[oauth] client registration refused", {
            status: res.status,
            error: serverError,
            description: serverDescription,
        });
        throw new OAuthRegistrationRefusedError({
            status: res.status,
            serverError,
            serverDescription,
        });
    }
    if (typeof obj.client_id === "string" && obj.client_id) {
        return obj.client_id;
    }
    console.warn("[oauth] client registration answered without a client_id", {
        status: res.status,
    });
    throw new OAuthRegistrationRefusedError({
        status: res.status,
        serverError,
        serverDescription,
    });
}

/**
 * The client id this app is registered under for `baseUrl` and the current
 * redirect URI, registering on first use. A cached id is only reused while the
 * homeserver still names the same issuer; a different issuer means the server
 * moved providers and the old registration means nothing there.
 * `deviceGrant` registers for QR sign-in, which needs the device-code grant.
 */
export async function ensureClientId(
    baseUrl: string,
    metadata: ValidatedAuthMetadata,
    target: RedirectTarget,
    opts: { deviceGrant?: boolean } = {},
): Promise<string> {
    const registered = registeredRedirectUri(target.redirectUri);
    const key = clientKey(baseUrl, registered, opts.deviceGrant);
    const clients = readClients();
    const cached = clients[key];
    if (cached && cached.issuer === metadata.issuer) return cached.clientId;

    const clientId = await registerOAuthClient(metadata, {
        client_name: "Quark",
        client_uri: target.clientUri,
        application_type: target.applicationType,
        redirect_uris: [registered],
        grant_types: opts.deviceGrant
            ? [
                  "authorization_code",
                  "refresh_token",
                  "urn:ietf:params:oauth:grant-type:device_code",
              ]
            : ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
    });
    writeClients({
        ...clients,
        [key]: { clientId, issuer: metadata.issuer },
    });
    return clientId;
}

// ------------------------------------------------------------------ attempt

function randomState(): string {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

const TEMP_SCOPE_KEY = "quark_oauth_temp_scope";
const pendingCache = new Map<string, PendingOAuth>();

interface EncryptedPendingOAuth {
    v: 1;
    state: string;
    iv: string;
    key: string;
    data: string;
}

function bytesToBase64(bytes: Uint8Array): string {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array<ArrayBuffer> {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

async function encryptPending(
    p: PendingOAuth,
): Promise<EncryptedPendingOAuth | null> {
    try {
        if (!globalThis.crypto?.subtle) return null;
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await crypto.subtle.generateKey(
            { name: "AES-GCM", length: 256 },
            true,
            ["encrypt", "decrypt"],
        );
        const plaintext = new TextEncoder().encode(JSON.stringify(p));
        const encrypted = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            key,
            plaintext,
        );
        const exported = await crypto.subtle.exportKey("raw", key);
        return {
            v: 1,
            state: p.state,
            iv: bytesToBase64(iv),
            key: bytesToBase64(new Uint8Array(exported)),
            data: bytesToBase64(new Uint8Array(encrypted)),
        };
    } catch {
        return null;
    }
}

async function decryptPending(
    envelope: EncryptedPendingOAuth,
): Promise<PendingOAuth | null> {
    try {
        if (!globalThis.crypto?.subtle) return null;
        const key = await crypto.subtle.importKey(
            "raw",
            base64ToBytes(envelope.key),
            { name: "AES-GCM" },
            false,
            ["decrypt"],
        );
        const decrypted = await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: base64ToBytes(envelope.iv) },
            key,
            base64ToBytes(envelope.data),
        );
        return JSON.parse(new TextDecoder().decode(decrypted)) as PendingOAuth;
    } catch {
        return null;
    }
}

function sessionGet(key: string): string | null {
    try {
        return sessionStorage.getItem(key);
    } catch {
        return null;
    }
}
function sessionSet(key: string, value: string): boolean {
    try {
        sessionStorage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
}
function sessionRemove(key: string): void {
    try {
        sessionStorage.removeItem(key);
    } catch {
        // ignore
    }
}

/** The pending key for `userId`. Falls back to a per-tab temp scope when no
 *  account is active yet, so a pending attempt is never stored under a shared
 *  bare key that another account on the device could read. */
function pendingKey(userId?: string | null): string {
    if (userId) return `${PENDING_KEY}:${userId}`;
    const temp = sessionGet(TEMP_SCOPE_KEY);
    if (temp) return `${PENDING_KEY}:${temp}`;
    return "";
}

async function savePending(p: PendingOAuth): Promise<void> {
    const key = pendingKey(p.userId);
    pendingCache.set(key || TEMP_SCOPE_KEY, p);
    if (!key) {
        // No account context and no temp scope yet: create one and stash it
        // in sessionStorage so the callback can find it on the same tab.
        const temp = randomState();
        if (!sessionSet(TEMP_SCOPE_KEY, temp)) return;
        const envelope = await encryptPending(p);
        if (!envelope) return;
        try {
            sessionStorage.setItem(
                `${PENDING_KEY}:${temp}`,
                JSON.stringify(envelope),
            );
            pendingCache.set(`${PENDING_KEY}:${temp}`, p);
        } catch {
            sessionRemove(TEMP_SCOPE_KEY);
        }
        return;
    }
    const envelope = await encryptPending(p);
    if (!envelope) return;
    try {
        sessionStorage.setItem(key, JSON.stringify(envelope));
        pendingCache.set(key, p);
    } catch {
        // Storage blocked: the callback will be rejected as unknown.
    }
}

/** Drop any pending OAuth attempt: the bare key plus the scoped key for `userId`. Call on account switch, session expiry, and logout. */
export function clearPendingOAuth(userId?: string | null): void {
    try {
        const temp = sessionGet(TEMP_SCOPE_KEY);
        pendingCache.delete(PENDING_KEY);
        pendingCache.delete(TEMP_SCOPE_KEY);
        if (userId) pendingCache.delete(`${PENDING_KEY}:${userId}`);
        if (temp) pendingCache.delete(`${PENDING_KEY}:${temp}`);
        sessionStorage.removeItem(PENDING_KEY);
        if (userId) sessionStorage.removeItem(`${PENDING_KEY}:${userId}`);
        if (temp) sessionStorage.removeItem(`${PENDING_KEY}:${temp}`);
        sessionStorage.removeItem(TEMP_SCOPE_KEY);
        // Remove pending attempts written by older versions.
        localStorage.removeItem(PENDING_KEY);
        if (userId) localStorage.removeItem(`${PENDING_KEY}:${userId}`);
        if (temp) localStorage.removeItem(`${PENDING_KEY}:${temp}`);
    } catch {
        // ignore storage errors
    }
}

function clearPending(userId?: string | null): void {
    clearPendingOAuth(userId);
}

/** The pending attempt, if any and not expired for `userId`. Does not consume it. */
function readPending(userId?: string | null): PendingOAuth | null {
    try {
        const key = pendingKey(userId);
        if (!key) {
            for (const pending of pendingCache.values()) {
                if (
                    (!pending.userId || !userId || pending.userId === userId) &&
                    Date.now() - pending.createdAt <= PENDING_TTL_MS
                ) {
                    return pending;
                }
            }
            return null;
        }
        const cached = pendingCache.get(key);
        if (cached) {
            if (Date.now() - cached.createdAt > PENDING_TTL_MS) {
                pendingCache.delete(key);
                clearPending(userId);
                return null;
            }
            return cached;
        }
        const raw = sessionStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as
            Partial<PendingOAuth> | EncryptedPendingOAuth | null;
        if (
            "v" in (parsed ?? {}) &&
            (parsed as EncryptedPendingOAuth).v === 1
        ) {
            return null;
        }
        const p = parsed as Partial<PendingOAuth> | null;
        if (
            typeof p?.state !== "string" ||
            typeof p.codeVerifier !== "string" ||
            typeof p.deviceId !== "string" ||
            typeof p.clientId !== "string" ||
            typeof p.issuer !== "string" ||
            typeof p.baseUrl !== "string" ||
            typeof p.redirectUri !== "string" ||
            typeof p.createdAt !== "number" ||
            Date.now() - p.createdAt > PENDING_TTL_MS
        ) {
            clearPending(userId);
            return null;
        }
        return p as PendingOAuth;
    } catch {
        return null;
    }
}

async function readPendingAsync(
    userId?: string | null,
): Promise<PendingOAuth | null> {
    const cached = readPending(userId);
    if (cached) return cached;
    try {
        const key = pendingKey(userId);
        if (!key) return null;
        const raw = sessionStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as
            Partial<PendingOAuth> | EncryptedPendingOAuth | null;
        if (!("v" in (parsed ?? {}))) return null;
        const envelope = parsed as EncryptedPendingOAuth;
        if (envelope.v !== 1) return null;
        const pending = await decryptPending(envelope);
        if (
            !pending ||
            pending.state !== envelope.state ||
            typeof pending.codeVerifier !== "string" ||
            typeof pending.deviceId !== "string" ||
            typeof pending.clientId !== "string" ||
            typeof pending.issuer !== "string" ||
            typeof pending.baseUrl !== "string" ||
            typeof pending.redirectUri !== "string" ||
            typeof pending.createdAt !== "number" ||
            Date.now() - pending.createdAt > PENDING_TTL_MS
        ) {
            clearPending(userId);
            return null;
        }
        pendingCache.set(key, pending);
        return pending;
    } catch {
        return null;
    }
}

/**
 * Leave for the provider. Registers the client first when needed, so a
 * refused registration rejects here, before the page is left.
 */
export async function beginOAuthLogin(opts: {
    baseUrl: string;
    metadata: ValidatedAuthMetadata;
    register?: boolean;
    slidingSync: boolean;
}): Promise<void> {
    const target = redirectTarget();
    const clientId = await ensureClientId(opts.baseUrl, opts.metadata, target);
    const oauth2 = new OAuth2(opts.metadata, { clientId });
    const state = randomState();
    const wantsCreate =
        opts.register &&
        opts.metadata.prompt_values_supported?.includes("create");
    const url = await oauth2.generateAuthorizationCodeGrantUrl(
        state,
        target.redirectUri,
        "query",
        wantsCreate ? "create" : undefined,
    );
    await savePending({
        state,
        codeVerifier: oauth2.context.codeVerifier,
        deviceId: oauth2.context.deviceId,
        clientId,
        issuer: opts.metadata.issuer,
        baseUrl: opts.baseUrl,
        redirectUri: target.redirectUri,
        slidingSync: opts.slidingSync,
        createdAt: Date.now(),
        userId: auth.userId ?? undefined,
    });
    openLoginUrl(url);
}

// Callback URLs already read in this process (see the header comment).
const seenCallbacks = new Set<string>();

/**
 * Parse a URL the flow may have come back on. Null when it is not an OAuth
 * callback, was already read, or no attempt is pending (stale or unrelated).
 * "invalid" when the state does not match the pending attempt (which stays
 * pending) or the response names a different issuer (RFC 9207 mix-up
 * defence; that attempt is burned). A matching state consumes the attempt.
 *
 * `userId` scopes the pending lookup to the account that started it, so a
 * callback arriving after an account switch cannot consume another account's
 * attempt.
 */
export function readOAuthCallback(
    rawUrl: string,
    userId?: string | null,
): OAuthCallback | null {
    let url: URL;
    try {
        url = new URL(rawUrl, window.location.origin);
    } catch {
        return null;
    }
    if (!hasOAuthParams(url)) return null;
    if (seenCallbacks.has(url.href)) return null;
    seenCallbacks.add(url.href);
    const pending = readPending(userId);
    if (!pending) return null;
    if (url.searchParams.get("state") !== pending.state)
        return { kind: "invalid" };
    clearPending(userId);
    const iss = url.searchParams.get("iss");
    if (iss !== null && iss !== pending.issuer) return { kind: "invalid" };
    const error = url.searchParams.get("error");
    if (error) {
        return {
            kind: "denied",
            error,
            description: url.searchParams.get("error_description") ?? undefined,
            pending,
        };
    }
    const code = url.searchParams.get("code");
    if (!code) return { kind: "invalid" };
    return { kind: "ok", code, pending };
}

export async function readOAuthCallbackAsync(
    rawUrl: string,
    userId?: string | null,
): Promise<OAuthCallback | null> {
    let url: URL;
    try {
        url = new URL(rawUrl, window.location.origin);
    } catch {
        return null;
    }
    if (!hasOAuthParams(url)) return null;
    if (seenCallbacks.has(url.href)) return null;
    seenCallbacks.add(url.href);
    const pending = await readPendingAsync(userId);
    if (!pending) return null;
    if (url.searchParams.get("state") !== pending.state)
        return { kind: "invalid" };
    clearPending(userId);
    const iss = url.searchParams.get("iss");
    if (iss !== null && iss !== pending.issuer) return { kind: "invalid" };
    const error = url.searchParams.get("error");
    if (error) {
        return {
            kind: "denied",
            error,
            description: url.searchParams.get("error_description") ?? undefined,
            pending,
        };
    }
    const code = url.searchParams.get("code");
    if (!code) return { kind: "invalid" };
    return { kind: "ok", code, pending };
}

/** Whether a URL carries OAuth callback parameters (a code or an error, with a state). */
export function hasOAuthParams(url: URL): boolean {
    return (
        url.searchParams.has("state") &&
        (url.searchParams.has("code") || url.searchParams.has("error"))
    );
}

/** Whether `url` is the return of the attempt saved here. Read-only: the
 * boot path uses it to skip session restore so the sign-in form can finish
 * the exchange instead of the previous account being restored over it.
 *
 * `userId` scopes the lookup to the account that started the attempt. */
export function isPendingOAuthCallback(
    rawUrl: string,
    userId?: string | null,
): boolean {
    let url: URL;
    try {
        url = new URL(rawUrl, window.location.origin);
    } catch {
        return false;
    }
    if (!hasOAuthParams(url)) return false;
    const key = pendingKey(userId);
    if (!key) return false;
    const raw = sessionGet(key);
    if (raw) {
        try {
            const parsed = JSON.parse(raw) as
                Partial<PendingOAuth> | EncryptedPendingOAuth;
            if ("v" in parsed && parsed.v === 1) {
                return url.searchParams.get("state") === parsed.state;
            }
        } catch {
            // Fall through to the in-memory and legacy read path.
        }
    }
    const pending = readPending(userId);
    return !!pending && url.searchParams.get("state") === pending.state;
}

/** `url` without the OAuth callback parameters. */
export function withoutOAuthParams(url: URL): URL {
    const clean = new URL(url);
    for (const p of [
        "code",
        "state",
        "error",
        "error_description",
        "error_uri",
        "iss",
    ])
        clean.searchParams.delete(p);
    // URLSearchParams writes a bare "?add" back as "?add="; keep it bare.
    clean.search = clean.search.replace(/=(?=&|$)/g, "");
    return clean;
}
