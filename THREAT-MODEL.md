# Threat model: Quark (Matrix client)

<!-- threat-model-format: 1 -->

## System

Quark is a Discord-like Matrix client: static SvelteKit SPA (no SSR), Svelte 5 + TypeScript, matrix-js-sdk + livekit-client. Ships as web/PWA, Windows desktop (Electron), Android (Capacitor). iOS, macOS, Linux, Flatpak, F-Droid, Docker, apns-pwa, AltStore do not ship. Identity server and email/3PID invites removed; English and Turkish UI only. `scripts/`, `static/` service worker, `android/`, `electron/` ship. Only built-in plugins ship. The web/PWA build fetches `/config.json` at startup; Electron and Android never read it.

## Principals

- P1 Local attacker with device/app access: reads scopedStorage/IndexedDB, session, crypto keys. Trusted for nothing.
- P2 Homeserver (tuwunel, user-configurable): controls sliding sync/room state; may reorder/delay/suppress. Trusted for spec-compliant delivery/auth only.
- P3 Remote Matrix contact: sends events, reactions, formatted_body HTML, mxc:// attachments. Trusted for nothing beyond own sent events.
- P4 User/account owner: controls login, rooms, messages, plugin enablement, local device. Trusted for own account/device only.

## Assets

- A1 Matrix session, access tokens, credentials (accounts.svelte.ts, scoped storage).
- A2 E2EE keys and decrypted content (crypto.ts, room encryptor map).
- A3 Message history, room membership, profile, contacts (stores, sliding sync).
- A4 Send messages/calls as the user (client send, livekit).
- A5 Local device/app privileges (Electron writes, Android notifications, service worker).

## Deployment facts

- Single-tenant per device; multiple accounts may be stored on one device. (assumed)
- Web/PWA browser, Electron desktop, Android app; target homeserver tuwunel but user-configurable. (assumed)
- No default push gateway or VAPID key; push off unless `VITE_PUSH_GATEWAY_URL`/`config.json`. `config.json` is web/PWA only; Electron and Android never read it.
- Production CSP in `svelte.config.js`, build-only; dev server does not prove CSP.

## Wanted

- W1 Remote contact/homeserver causes script execution or E2EE exfiltration via crafted event/HTML (formatted_body, mxc:// image). Where: S2, S4.
- W2 Lower-trust principal reads/modifies another account's session/keys/scoped storage on a shared device. Where: S1, S6.
- W3 Compromised homeserver makes the client accept stale/replayed session state or ignore clock-skew bounds. Where: S3, S5.
- W4 (retired) — local plugin loading removed; only built-in plugins ship, reviewed with the code.
- W5 Unauthenticated network attacker influences push delivery/payloads where a gateway is configured. Where: S9.
- W6 Local device compromise reads the owner's own session/E2EE keys. Where: S1, S5, S6.

## Not wanted

- N1 DoS needing an authenticated admin or the user's own repeated action. Reason: accepted risk; private client, no shared server. Source: AGENTS.md.
- N2 Timing difference on a non-secret value. Reason: not a boundary violation. Source: review practice (assumed).
- N3 Defects in `scripts/` and tests. Reason: does not ship. Source: repo layout (assumed).
- N4 Missing CSP/hardening on the dev server. Reason: dev-only, not shipped; production CSP is build-only. Source: AGENTS.md (assumed).

## Validation

- V1 Finding names the event/request, principal, and handler/path crossing the boundary.
- V2 Render crafted Matrix event HTML through `sanitizeMatrixHtml`; assert no `<script>`, `javascript:`, or inline handler survives. Verify `MAX_FUTURE_SKEW_MS`/`MAX_GRACE_MS` match across `activeSession.ts`, `static/sw.js`, `MatrixMessagingService.java` via `checkActiveSessionConstants.ts`.
- V3 Storage finding: test scopedStorage/IndexedDB keys confirm per-account isolation.
- V4 Plugin finding: shows a plugin gating timeline rendering or reaching `client.ts` outside `hostApi.ts`/`pluginBoot.ts`/`pluginHost.ts`.
- V5 Crypto finding: shows out-of-band state accepted without `ensureRoomCryptoConfigured(room)`, or a send gated on `isEncryptionEnabledInRoom()` instead of the encryptor map.

## Surfaces

### S1 Session & scoped storage (+ login/restore)

- paths: `src/lib/stores/accounts.svelte.ts`, `src/lib/utils/scopedStorage.ts`, `src/routes/+page.svelte`, `src/lib/components/layout/AppShell.svelte`
- reached by: P4, P1
- input: user credentials, per-account session blob, device storage
- invariants:
    - I1 Per-account key isolation; no account's keys under another's prefix. Enforced: `scopedStorage.ts`.
    - I2 Login/session restore only via the SDK client after successful auth; session blob stored per-account in scopedStorage. Enforced: `accounts.svelte.ts`, `client.ts`.
- sinks: session blob / crypto keys read/write; login.

### S2 Timeline / message rendering

- paths: `src/lib/utils/sanitizeHtml.ts`, `src/lib/plugins/embeds.ts`
- reached by: P3, P2
- input: formatted_body HTML, reaction keys, mxc:// attachments from remote contacts and the homeserver
- invariants:
    - I3 Untrusted HTML passes `sanitizeMatrixHtml` before `{@html}`; reaction keys never interpolated into style strings. Enforced: `sanitizeHtml.ts`, AGENTS.md.
- sinks: `{@html}` / `innerHTML`.

### S3 Sliding sync

- paths: `src/lib/matrix/slidingSync.ts`
- reached by: P2
- input: room/list state and `required_state` from the homeserver
- invariants:
    - I4 `required_state` types listed literally, with one `*` exception for `m.space.child` (space rooms). Enforced: `slidingSync.ts`.
- sinks: room state application.

### S4 Media / mxc

- paths: `src/lib/stores/mediaAuth.svelte.ts`, `src/lib/matrix/media.ts`
- reached by: P3, P2
- input: mxc:// media URLs from remote contacts and the homeserver
- invariants:
    - I5 Image requests deferred/validated via `mediaAuth` deferSrc before fetch. Enforced: `mediaAuth.svelte.ts`.
- sinks: media fetch.

### S5 Active session / heartbeat

- paths: `src/lib/utils/activeSession.ts`, `static/sw.js`, `android/app/src/main/java/com/fatihertem/quark/MatrixMessagingService.java`
- reached by: P4, P2
- input: device timestamps and clock-skew parameters from the homeserver
- invariants:
    - I6 `MAX_FUTURE_SKEW_MS = 300000`, `MAX_GRACE_MS = 7200000` match across all three copies; broken-clock heartbeat (`ts > now + MAX_FUTURE_SKEW_MS`) rejected; `graceMs` clamped to `MAX_GRACE_MS`. Enforced: `activeSession.ts`, `scripts/check-active-session-sync.mjs`.
- sinks: active/silent device decisions.

### S6 E2EE crypto

- paths: `src/lib/matrix/crypto.ts`, `src/lib/matrix/roomHealing.ts`
- reached by: P4, P2
- input: room encryption state and out-of-band state from the homeserver/sync
- invariants:
    - I7 Out-of-band state injection calls `ensureRoomCryptoConfigured(room)`; encryption gated on the encryptor map, not `isEncryptionEnabledInRoom()`. Enforced: `crypto.ts`, `roomHealing.ts`, `client.ts`, AGENTS.md.
- sinks: encryptor map, key storage, send.

### S7 Plugin host

- paths: `src/lib/plugins/hostApi.ts`, `src/lib/plugins/pluginBoot.ts`, `src/lib/stores/plugins.svelte.ts`, `src/lib/matrix/pluginHost.ts`
- reached by: P4
- input: plugin enablement and built-in plugin code shipped with the app
- invariants:
    - I8 Only `hostApi.ts`/`pluginBoot.ts` (plugin side) and `pluginHost.ts` (matrix SDK boundary) touch `client.ts`; plugins never gate rendering; built-ins only, reviewed with code. Enforced: `hostApi.ts`, `pluginBoot.ts`, `pluginHost.ts`, AGENTS.md.
- sinks: host API calls, timeline rendering decisions.

### S8 LiveKit calls

- paths: `src/lib/matrix/livekitCall.ts`
- reached by: P4, P3
- input: call initiation by the user; LiveKit credentials from the homeserver
- invariants:
    - I9 Calls only placed by the user; LiveKit credentials come from the homeserver. Enforced: `livekitCall.ts`.
- sinks: call placement, device media access.

### S9 Push

- paths: `src/lib/push.ts`, `src/lib/webPush.ts`
- reached by: P3, P2 + gateway
- input: push subscription and payloads from the (optional) push gateway
- invariants:
    - I10 No default gateway/VAPID key; push off unless configured via `VITE_PUSH_GATEWAY_URL`/`config.json`. Enforced: `push.ts`, `webPush.ts`, AGENTS.md.
- sinks: push registration/delivery.

### S10 Electron / Android local IPC

- paths: `electron/serverGuards.cjs`, `electron/main.cjs`
- reached by: P1, app
- input: IPC messages from the main window frame
- invariants:
    - I1 Link/download/updater/restart IPC runs only from the main window top frame (`isMainSender`). Enforced: `serverGuards.cjs`, AGENTS.md.
- sinks: file write, link open, updater, restart.

## Global invariants

- G1 SDK objects mutate in place; SDK access funnels through `client.ts` `on*` helpers (return unsubscribe); store handlers bump `roomsTick`/`timelineTick` so no stale UI. Enforced: `client.ts`, `stores/*.svelte.ts`.
- G2 Untrusted HTML and raw reaction keys never reach `{@html}`/style string without `sanitizeMatrixHtml`/no interpolation. Enforced: `sanitizeHtml.ts`.
