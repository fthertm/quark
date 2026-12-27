// SSO sign-in (m.login.sso / m.login.cas). Covers homeservers that sign users
// in through an external OIDC / OAuth / SAML provider, and OIDC-native servers
// (Matrix Authentication Service) through their compat SSO layer.
//
// The flow leaves the app: the homeserver's SSO page runs in a browser and
// redirects back with a one-time `loginToken`, which is then redeemed via
// m.login.token. Where it comes back depends on the runtime:
//   - web:      this origin, `/?sso_state=…&loginToken=…` (full page load)
//   - Electron: the system browser hits the app's local server at
//               `/sso-callback`, which forwards it over IPC (electron/main.cjs)
//   - Android:  the `com.fatihertem.quark://sso` deep link (AndroidManifest.xml)
// A random `sso_state` nonce round-trips through the redirect and must match
// the pending attempt saved here before a token is ever redeemed.

import { Capacitor } from "@capacitor/core";
import { getSsoRedirectUrl } from "$lib/matrix/client";
import { auth } from "$lib/stores/auth.svelte";
import {
    NATIVE_SCHEME,
    isElectronWithSso,
    openLoginUrl,
} from "$lib/matrix/loginRedirect";
import {
    clearPendingSso,
    readPendingSso,
    savePendingSso,
    type PendingSso,
} from "$lib/matrix/ssoPending";

export { clearPendingSso };
export type { PendingSso };

const STATE_PARAM = "sso_state";
const TOKEN_PARAM = "loginToken";
const NATIVE_CALLBACK = `${NATIVE_SCHEME}://sso`;

export type SsoCallback =
    | { kind: "ok"; loginToken: string; pending: PendingSso }
    | { kind: "invalid" };

function randomState(): string {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

// Callback URLs already read in this process. Android keeps handing back the
// launch URL that cold-started the app, so it must not be replayed against a
// later attempt.
const seenCallbacks = new Set<string>();

// SSO loginTokens already redeemed through readSsoCallback. A loginToken is
// single-use: once it has been handed back via the callback URL, any later
// attempt to redeem it (e.g. from a logged or leaked callback URL) is rejected.
const redeemedSsoTokens = new Set<string>();

/** Where the homeserver should send the browser back to, per runtime. */
function callbackUrl(state: string, addMode: boolean): string {
    if (Capacitor.isNativePlatform()) {
        return `${NATIVE_CALLBACK}?${STATE_PARAM}=${state}`;
    }
    if (isElectronWithSso()) {
        return `${window.location.origin}/sso-callback?${STATE_PARAM}=${state}`;
    }
    // Keep "?add" so the reload lands back on the add-account form rather
    // than restoring the already-active account.
    const add = addMode ? "add&" : "";
    return `${window.location.origin}/?${add}${STATE_PARAM}=${state}`;
}

/** Leave for the homeserver's SSO page. */
export function beginSsoLogin(opts: {
    baseUrl: string;
    loginType: "sso" | "cas";
    idpId?: string;
    register?: boolean;
    slidingSync: boolean;
    addMode: boolean;
}): void {
    const state = randomState();
    savePendingSso({
        state,
        baseUrl: opts.baseUrl,
        slidingSync: opts.slidingSync,
        addMode: opts.addMode,
        createdAt: Date.now(),
        userId: auth.userId ?? undefined,
    });
    const url = getSsoRedirectUrl(
        opts.baseUrl,
        callbackUrl(state, opts.addMode),
        {
            loginType: opts.loginType,
            idpId: opts.idpId,
            register: opts.register,
        },
    );
    openLoginUrl(url);
}

/**
 * Parse a URL the SSO flow may have come back on. Returns null when it
 * carries no loginToken, was already read, or no attempt is pending (a stale
 * or unrelated URL); "invalid" when the nonce does not match the pending
 * attempt, which stays pending. Only a match consumes the attempt.
 */
export function readSsoCallback(
    rawUrl: string,
    userId?: string | null,
): SsoCallback | null {
    let url: URL;
    try {
        url = new URL(rawUrl, window.location.origin);
    } catch {
        return null;
    }
    const loginToken = url.searchParams.get(TOKEN_PARAM);
    if (!loginToken) return null;
    if (seenCallbacks.has(url.href)) return null;
    if (redeemedSsoTokens.has(loginToken)) return null;
    seenCallbacks.add(url.href);
    const pending = readPendingSso(userId);
    if (!pending) return null;
    // A mismatched nonce leaves the pending attempt untouched: a forged or
    // stale callback must not be able to cancel the real sign-in.
    if (url.searchParams.get(STATE_PARAM) !== pending.state)
        return { kind: "invalid" };
    clearPendingSso(userId);
    redeemedSsoTokens.add(loginToken);
    return { kind: "ok", loginToken, pending };
}

/** Whether a URL carries SSO callback parameters worth stripping. */
export function hasSsoParams(url: URL): boolean {
    return (
        url.searchParams.has(TOKEN_PARAM) || url.searchParams.has(STATE_PARAM)
    );
}

/** `url` without the SSO callback parameters. */
export function withoutSsoParams(url: URL): URL {
    const clean = new URL(url);
    clean.searchParams.delete(TOKEN_PARAM);
    clean.searchParams.delete(STATE_PARAM);
    // URLSearchParams writes a bare "?add" back as "?add="; keep it bare.
    clean.search = clean.search.replace(/=(?=&|$)/g, "");
    return clean;
}
