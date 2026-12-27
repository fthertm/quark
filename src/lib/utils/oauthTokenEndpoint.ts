// Where an OAuth session's token endpoint lives. The homeserver serves
// auth_metadata, so it could name the same issuer the account signed in with
// while sending token_endpoint to another host. Account creation pins the
// endpoint; sessions saved before that pin resolve it from the issuer's own
// discovery document instead.

import type { OAuthSessionInfo } from "./accounts";

const DISCOVERY_TIMEOUT_MS = 8000;

export function sameOAuthIssuer(a: string, b: string): boolean {
    return a.replace(/\/+$/, "") === b.replace(/\/+$/, "");
}

function schemeAllowed(url: URL, issuer: string): boolean {
    if (url.protocol === "https:") return true;
    // Plain http only for a plain-http issuer (a LAN test server).
    return (
        issuer.toLowerCase().startsWith("http://") && url.protocol === "http:"
    );
}

/** A token endpoint URL usable for `issuer`, or null. */
export function validateTokenEndpoint(
    raw: unknown,
    issuer: string,
): string | null {
    if (typeof raw !== "string" || !raw) return null;
    try {
        const url = new URL(raw);
        if (!schemeAllowed(url, issuer)) return null;
        if (url.username || url.password) return null;
        return url.href;
    } catch {
        return null;
    }
}

function discoveryUrls(issuer: string): string[] {
    let url: URL;
    try {
        url = new URL(issuer);
    } catch {
        return [];
    }
    if (!schemeAllowed(url, issuer)) return [];
    const base = issuer.replace(/\/+$/, "");
    const out = [`${base}/.well-known/openid-configuration`];
    const path = url.pathname.replace(/\/+$/, "");
    const rfc8414 = `${url.origin}/.well-known/oauth-authorization-server${path}`;
    if (!out.includes(rfc8414)) out.push(rfc8414);
    return out;
}

/** The provider's token endpoint from its own discovery document, or null. */
export async function discoverTokenEndpoint(
    issuer: string,
    fetchFn: typeof fetch,
    timeoutMs: number = DISCOVERY_TIMEOUT_MS,
): Promise<string | null> {
    for (const url of discoveryUrls(issuer)) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await fetchFn(url, {
                signal: controller.signal,
                headers: { Accept: "application/json" },
            });
            if (!res.ok) continue;
            const doc: unknown = await res.json();
            if (!doc || typeof doc !== "object") continue;
            const d = doc as { issuer?: unknown; token_endpoint?: unknown };
            if (
                typeof d.issuer !== "string" ||
                !sameOAuthIssuer(d.issuer, issuer)
            )
                continue;
            const endpoint = validateTokenEndpoint(d.token_endpoint, issuer);
            if (endpoint) return endpoint;
        } catch {
            // Try the next discovery document.
        } finally {
            clearTimeout(timer);
        }
    }
    return null;
}

/**
 * The token endpoint for a saved session: its pinned endpoint when present,
 * otherwise the issuer's discovery document. `fallback` (homeserver metadata)
 * is only accepted for legacy sessions without a pin and only on the issuer's
 * own origin; a malformed pin never falls back.
 */
export async function resolveSessionTokenEndpoint(
    oauth: Pick<OAuthSessionInfo, "issuer" | "tokenEndpoint">,
    fetchFn: typeof fetch,
    opts: { timeoutMs?: number; fallback?: unknown } = {},
): Promise<string | null> {
    const pinned = validateTokenEndpoint(oauth.tokenEndpoint, oauth.issuer);
    if (pinned) return pinned;
    if (oauth.tokenEndpoint !== undefined) return null;
    const discovered = await discoverTokenEndpoint(
        oauth.issuer,
        fetchFn,
        opts.timeoutMs,
    );
    if (discovered) return discovered;
    const fallback = validateTokenEndpoint(opts.fallback, oauth.issuer);
    if (!fallback) return null;
    try {
        if (new URL(fallback).origin === new URL(oauth.issuer).origin)
            return fallback;
    } catch {
        // Unparseable issuer.
    }
    return null;
}

/**
 * Homeserver auth metadata with token_endpoint replaced by the session's
 * pinned (or issuer-discovered) endpoint. Null when the metadata claims a
 * different issuer or no endpoint can be trusted.
 */
export async function pinAuthMetadata<T extends { issuer: string }>(
    metadata: T,
    oauth: Pick<OAuthSessionInfo, "issuer" | "tokenEndpoint">,
    fetchFn: typeof fetch,
    opts: { timeoutMs?: number; fallback?: unknown } = {},
): Promise<(T & { token_endpoint: string }) | null> {
    if (!sameOAuthIssuer(metadata.issuer, oauth.issuer)) return null;
    const endpoint = await resolveSessionTokenEndpoint(oauth, fetchFn, opts);
    if (!endpoint) return null;
    return { ...metadata, token_endpoint: endpoint };
}
