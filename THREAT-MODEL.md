# Threat model: Quark (Matrix client)

<!-- threat-model-format: 1 -->

## System

Quark is a Discord-like Matrix client: static SvelteKit SPA (no SSR), Svelte 5 + TypeScript, matrix-js-sdk + livekit-client. Ships as web/PWA, Windows desktop (Electron), Android (Capacitor). iOS, macOS, Linux, Flatpak, F-Docker, Docker, apns-pwa, AltStore do not ship. Identity-server and email/3PID invites removed; English and Turkish UI only. `scripts/`, `static/` service worker, `android/`, `electron/` ship. Only built-in plugins ship — local/folder-loaded plugin support was removed.

## Principals

- P1 User/account owner: controls login, rooms, messages, plugin enablement, local device. Trusted for own account/device only.
- P2 Remote Matrix contact: sends events, reactions, formatted_body HTML, mxc:// attachments. Trusted for nothing beyond own sent events.
- P3 Homeserver (tuwunel, user-configurable): controls sliding sync/room state; may reorder/delay/suppress. Trusted for spec-compliant delivery/auth only.
- P4 Local attacker with device/app access: reads scopedStorage/IndexedDB, session, crypto keys. Trusted for nothing.

## Assets

- A1 Matrix session, access tokens, credentials (accounts.svelte.ts, scoped storage).
- A2 E2EE keys and decrypted content (crypto.ts, room encryptor map).
- A3 Message history, room membership, profile, contacts (stores, sliding sync).
- A4 Send messages/calls as the user (client send, livekit).
- A5 Local device/app privileges (Electron writes, Android notifications, service worker).

## Deployment facts

- Single-tenant per device; multiple accounts may be stored on one device. (assumed)
- Web/PWA browser, Electron desktop, Android app; target homeserver tuwunel but user-configurable. (assumed)
- No default push gateway or VAPID key; push off unless `VITE_PUSH_GATEWAY_URL`/`config.json`.
- Production CSP in `svelte.config.js`, build-only; dev server does not prove CSP.

## Wanted

- W1 Remote contact/homeserver causes script execution or E2EE exfiltration via crafted event/HTML (formatted_body, mxc:// image). Where: S2, S4.
- W2 Lower-trust principal reads/modifies another account's session/keys/scoped storage on shared device. Where: S1, S6.
- W3 Compromised homeserver makes client accept stale/replayed session state or ignore clock-skew bounds. Where: S3, S5.
- W4 n/a (retired) — local plugin loading removed; only built-in plugins ship, reviewed with the code.
- W5 Unauthenticated network attacker influences push delivery/payloads where a gateway is configured. Where: S7.

## Not wanted

- N1 DoS needing an authenticated admin or the user's own repeated action. Reason: accepted risk; private client, no shared server. Source: AGENTS.md.
- N2 Timing difference on a non-secret value. Reason: not a boundary violation. Source: review practice (assumed).
- N3 Defects in scripts/ and tests. Reason: does not ship. Source: repo layout (assumed).

## Validation

- V1 Finding names the event/request, principal, and handler/path crossing the boundary.
- V2 Render crafted Matrix event HTML through `sanitizeMatrixHtml`; assert no `<script>`, `javascript:`, inline handler survives. Verify `MAX_FUTURE_SKEW_MS`/`MAX_GRACE_MS` match across `activeSession.ts`, `static/sw.js`, `MatrixMessagingService.java` via `checkActiveSessionConstants.ts`.
- V3 Storage finding: test scopedStorage/IndexedDB keys confirm per-account isolation.

## Surfaces

### S1 Session & scoped storage — `src/lib/stores/accounts.svelte.ts`, `src/lib/utils/scopedStorage.ts` — P1, P4

- I1 Per-account key isolation; no account's keys under another's prefix. Enforced: `scopedStorage.ts`.
- I2 `MAX_FUTURE_SKEW_MS`/`MAX_GRACE_MS` match across three platform copies. Enforced: `checkActiveSessionConstants.ts`.
- Sink: session blob / crypto keys read/write.

### S2 Timeline / message rendering — `src/lib/utils/sanitizeHtml.ts`, `src/lib/plugins/embeds.ts` — P2, P3

- I3 Untrusted HTML passes `sanitizeMatrixHtml` before `{@html}`; reaction keys never interpolated into style strings. Enforced: `sanitizeHtml.ts`, AGENTS.md.
- Sink: `{@html}` / `innerHTML`.

### S3 Sliding sync — `src/lib/matrix/slidingSync.ts` — P3

- I4 `required_state` types listed literally (no `*`). Enforced: `slidingSync.ts`.
- I5 Out-of-band state injection calls `ensureRoomCryptoConfigured(room)`; encryption gated on encryptor map, not `isEncryptionEnabledInRoom()`. Enforced: `slidingSync.ts`, AGENTS.md.
- Sink: room state application, encryption config.

### S4 Media / mxc — `src/lib/stores/mediaAuth.svelte.ts` — P2, P3

- I6 Image requests deferred/validated via `mediaAuth` deferSrc before fetch. Enforced: `mediaAuth.svelte.ts`.
- Sink: media fetch.

### S5 Active session / heartbeat — `src/lib/utils/activeSession.ts`, `static/sw.js`, `android/app/src/main/java/com/fatihertem/quark/MatrixMessagingService.java` — P1, P3

- I7 `MAX_FUTURE_SKEW_MS = 300000`, `MAX_GRACE_MS = 7200000` match across all three copies; broken-clock heartbeat (`ts > now + MAX_FUTURE_SKEW_MS`) rejected; `graceMs` clamped to `MAX_GRACE_MS`. Enforced: `activeSession.ts`, `checkActiveSessionConstants.ts`.
- Sink: active/silent device decisions.

### S6 Plugin host — `src/lib/plugins/hostApi.ts`, `src/lib/plugins/pluginBoot.ts`, `src/lib/stores/plugins.svelte.ts` — P1 (built-in only)

- I8 Only `hostApi.ts`/`pluginBoot.ts` touch `client.ts`; plugins never gate rendering; no local/user-loaded plugins — built-ins only, reviewed with code. Enforced: `hostApi.ts`, `pluginBoot.ts`, AGENTS.md.
- Sink: host API calls, timeline rendering decisions.

### S7 Push — `src/lib/push.ts`, `src/lib/webPush.ts` — P2, P3 + gateway

- I9 No default gateway/VAPID key; push off unless configured. Enforced: `push.ts`, `webPush.ts`, AGENTS.md.
- Sink: push registration/delivery.

### S8 Electron / Android local IPC — `electron/serverGuards.cjs`, `electron/main.cjs` — P4, app

- I10 Link/download/updater/restart IPC runs only from main window top frame (`isMainSender`). Enforced: `serverGuards.cjs`, AGENTS.md.
- Sink: file write, link open, updater, restart.

## Global invariants

- G1 SDK objects mutate in place; SDK access funnels through `client.ts` `on*` helpers (return unsubscribe); store handlers bump `roomsTick`/`timelineTick` so no stale UI. Enforced: `client.ts`, `stores/*.svelte.ts`.
- G2 Untrusted HTML and raw reaction keys never reach `{@html}`/style string without `sanitizeMatrixHtml`/no interpolation. Enforced: `sanitizeHtml.ts`.
