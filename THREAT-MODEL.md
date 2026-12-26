# Threat model: Quark (Matrix client)

<!-- threat-model-format: 1 -->

## System

Quark is a Discord-like Matrix client: static SvelteKit SPA (no SSR), Svelte 5 + TypeScript, matrix-js-sdk + livekit-client. Ships as web/PWA, Windows desktop (Electron), Android (Capacitor). iOS, macOS, Linux, Flatpak, F-Droid, Docker, apns-pwa, AltStore do not ship. Identity server and email/3PID invites removed; English and Turkish UI only. `scripts/`, `static/` service worker, `android/`, `electron/` ship. Only built-in plugins ship; the shells also register the native, socket and frame bridges of the plugin host API (S12). The web/PWA build fetches `/config.json` at startup; Electron and Android never read it.

## Principals

- P1 (retired) Someone with access to a member's device: out of scope (N5).
- P2 Homeserver (user-configurable; the owner uses homeserver run by a third party): controls sliding sync/room state; may reorder/delay/suppress. Trusted for spec-compliant delivery/auth only.
- P3 Remote Matrix contact, including anyone on a federated server: sends invites, events, reactions, formatted_body HTML, mxc:// attachments. Trusted for nothing beyond own sent events.
- P4 User/account owner: controls login, rooms, messages, plugin enablement, local device. Trusted for own account/device only.
- P5 Release publisher: whoever can push to the repository, publish to `fthertm/quark` releases, or use the signing secrets. Can ship code to members.
- P6 Third-party services (embed, GIF, map, push and LiveKit hosts): serve content, not app code.
- P7 Websites and other apps on a member's device, without access to Quark's storage: may send intents or reach local listeners.

## Assets

- A1 Matrix session, access tokens, credentials (accounts.svelte.ts, scoped storage).
- A2 E2EE keys and decrypted content (crypto.ts, room encryptor map).
- A3 Message history, room membership, profile, contacts (stores, sliding sync).
- A4 Send messages/calls as the user (client send, livekit).
- A5 Local device/app privileges (Electron writes, Android notifications, service worker).
- A6 Release integrity: web-bundle signing key, Android keystore, GitHub releases, the Cloudflare account serving the web client.
- A7 Member IP address and location.

## Deployment facts

- Single-tenant per device; multiple accounts may be stored on one device. (assumed)
- Web/PWA browser, Electron desktop, Android app; homeserver is user-configurable and the repository's notes target tuwunel.
- The web client is hosted on Cloudflare Workers. Worker configuration is in `wrangler.jsonc`; response headers are in `static/_headers`. The release workflow deploys the web build with the `CLOUDFLARE_API_TOKEN` secret. The same Worker serves `/_matrix/push/v1/notify` (`src/push-gateway.ts`) using Cloudflare secrets; it fails closed unless `PUSH_ALLOWED_IPS` or `PUSH_TOKEN` is configured. (owner)
- The owner runs no homeserver and uses unredacted.org, which offers public sign-up. Federation is on. (owner; unredacted.org)
- Releases are tagged in GitHub; `release.yml` runs on `v*` tags and manual dispatch. It deploys the web build to Cloudflare Workers before creating the GitHub release.
- No default push gateway or VAPID key; push off unless `VITE_PUSH_GATEWAY_URL`/`config.json`. `config.json` is web/PWA only; Electron and Android never read it.
- Production CSP in `svelte.config.js`, build-only; dev server does not prove CSP.

## Wanted

- W1 Remote contact/homeserver causes script execution or E2EE exfiltration via crafted event/HTML/file (formatted_body, mxc:// image, attachment, theme CSS). Where: S2, S4, S13.
- W2 A remote party of one account reaches another account's session/keys/scoped storage on the same install. Where: S1, S4, S7.
- W3 Compromised homeserver makes the client accept stale/replayed session state or ignore clock-skew bounds. Where: S3, S5.
- W4 (retired) — local plugin loading removed; only built-in plugins ship, reviewed with the code.
- W5 Unauthenticated network attacker influences push delivery/payloads where a gateway is configured. Where: S9.
- W6 (retired) — device compromise is out of scope (N5).
- W7 Code outside a release, or script in the app page or a frame, uses the plugin bridges to run native code, open sockets or script another origin. Where: S12.
- W8 A party other than the owner gets code onto members' devices through an update or the release workflow. Where: S11.

## Not wanted

- N1 DoS needing an authenticated admin or the user's own repeated action. Reason: accepted risk; private client, no shared server. Source: AGENTS.md.
- N2 Timing difference on a non-secret value. Reason: not a boundary violation. Source: review practice (assumed).
- N3 Defects in tests and in developer-only scripts. Reason: not shipped. Scripts that run in a release or shape what ships (for example `scripts/build-bundle.mjs`) are in scope.
- N4 Missing CSP/hardening on the dev server. Reason: dev-only, not shipped; production CSP is build-only. Source: AGENTS.md (assumed).
- N5 Attacks needing access to a member's device or a compromised machine. Source: OPS.md; owner.
- N6 Attacks needing control of the web client's host. Reason: the client cannot defend against its own server. Source: OPS.md.

## Validation

- V1 Finding names the event/request, principal, and handler/path crossing the boundary.
- V2 Render crafted Matrix event HTML through `sanitizeMatrixHtml`; assert no `<script>`, `javascript:`, or inline handler survives. Verify `MAX_FUTURE_SKEW_MS`/`MAX_GRACE_MS` match across `activeSession.ts`, `static/sw.js`, `MatrixMessagingService.java` via `checkActiveSessionConstants.ts`.
- V3 Storage finding: test scopedStorage/IndexedDB keys confirm per-account isolation.
- V4 Plugin finding: shows a plugin gating timeline rendering or reaching `client.ts` outside `hostApi.ts`/`pluginBoot.ts`/`pluginHost.ts`.
- V5 Crypto finding: shows out-of-band state accepted without `ensureRoomCryptoConfigured(room)`, or a send gated on `isEncryptionEnabledInRoom()` instead of the encryptor map.

## Surfaces

### S1 Session & scoped storage (+ login/restore)

- paths: `src/lib/stores/accounts.svelte.ts`, `src/lib/utils/scopedStorage.ts`, `src/routes/+page.svelte`, `src/lib/components/layout/AppShell.svelte`
- reached by: P4, P2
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
    - I4 Every state type the app reads is named in `required_state`. The open room also asks `["*","*"]`, which tuwunel matches literally, so no type may depend on it. `*` in other entries is the state key. Enforced: `slidingSync.ts`.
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

- paths: `src/lib/push.ts`, `src/lib/webPush.ts`, `src/lib/utils/pushGateway.ts`, `src/push-gateway.ts`
- reached by: P3, P2 + gateway
- input: push subscription and payloads from the (optional) push gateway
- invariants:
    - I10 No default gateway/VAPID key; push off unless configured via `VITE_PUSH_GATEWAY_URL`/`config.json`. Gateway notify requires `PUSH_ALLOWED_IPS` and/or `PUSH_TOKEN`, validates app ids and allowlists Web Push endpoint hosts. Enforced: `push.ts`, `webPush.ts`, `pushGateway.ts`, AGENTS.md.
- sinks: push registration/delivery.

### S10 Electron / Android local IPC

- paths: `electron/serverGuards.cjs`, `electron/main.cjs`
- reached by: app
- input: IPC messages from the main window frame
- invariants:
    - I11 `isMainSender` guards update check, download, auto-update and bundle-ready, save-to-downloads, vault, link-page fetch and native-share relaunch. Enforced: `serverGuards.cjs`, `main.cjs`.
- sinks: file write, link open, updater, restart.

### S11 Updates and releases

- paths: `electron/bundleUpdater.cjs`, `electron/bundleFormat.cjs`, `electron/main.cjs`, `android/app/src/main/java/com/fatihertem/quark/WebBundleStore.java`, `android/app/src/main/java/com/fatihertem/quark/ApkUpdaterPlugin.java`, `scripts/build-bundle.mjs`, `.github/workflows/release.yml`
- reached by: P5
- input: release metadata, web bundles, installers, APKs
- invariants:
    - I12 A web bundle applies only if its manifest signature, version, shell hash, size and SHA-512 check out, and unpacking stays inside its folder. Enforced: `bundleFormat.cjs`, `bundleUpdater.cjs`, `WebBundleStore.java`, `WebBundleFormat.java`.
    - I13 In-app APK install requires the same package, a higher versionCode and the same signer. Enforced: `ApkUpdaterPlugin.java`.
- facts: Windows builds are not code-signed; installer updates come from GitHub releases through `electron-updater`.
- sinks: code run by the app, installer launch.

### S12 Plugin native, socket and frame bridges

- paths: `electron/pluginNative.cjs`, `electron/pluginSockets.cjs`, `electron/pluginFrames.cjs`, `electron/preload.cjs`, `android/app/src/main/java/com/fatihertem/quark/PluginNativePlugin.java`, `android/app/src/main/java/com/fatihertem/quark/PluginSocketsPlugin.java`
- reached by: script in the app page
- input: repository, commit and path of native files; socket endpoints; frame URL rules and scripts
- facts: native code is fetched from GitHub after a consent dialog (desktop: Node utility process; Android: loaded into the app process). Socket endpoint rules are checked in the page. Frame rules are desktop only.
- sinks: native code execution, TCP/UDP, script in other origins.

### S13 Untrusted files, themes and links

- paths: `src/lib/utils/attachmentMime.ts`, `src/lib/utils/themeCss.ts`, `src/lib/utils/linkPreviewPolicy.ts`, `electron/linkPage.cjs`, `android/app/src/main/java/com/fatihertem/quark/LinkPagePlugin.java`
- reached by: P3, P2, P6
- input: attachment types, shared theme CSS, link URLs and preview data
- invariants:
    - I14 Shared theme CSS passes `sanitizeThemeCss`. Enforced: `themeCss.ts`, `themeShare.ts`.
- facts: the default link-preview media policy is `all` (direct embeds load from the hosts the code names).
- sinks: blob URLs, stylesheets, outbound requests.

### S14 Sign-in callbacks and intents

- paths: `src/lib/matrix/sso.ts`, `src/lib/matrix/oauth.ts`, `electron/main.cjs`, `android/app/src/main/java/com/fatihertem/quark/TrustedIntent.java`
- reached by: P7, P2
- input: SSO/OAuth callbacks, deep links, intents
- invariants:
    - I16 An SSO callback must carry the pending `sso_state` nonce. Enforced: `sso.ts`.
    - I17 Privileged intent extras require the app's own trust token. Enforced: `TrustedIntent.java`, `MainActivity.java`.
- sinks: session creation, app navigation.

## Global invariants

- G1 SDK objects mutate in place; SDK access funnels through `client.ts` `on*` helpers (return unsubscribe); store handlers bump `roomsTick`/`timelineTick` so no stale UI. Enforced: `client.ts`, `stores/*.svelte.ts`.
- G2 Untrusted HTML and raw reaction keys never reach `{@html}`/style string without `sanitizeMatrixHtml`/no interpolation. Enforced: `sanitizeHtml.ts`.
