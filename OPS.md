# OPS

Runbook for hosting Quark for our friend group. The web build is static files;
Windows and Android ignore `config.json` and ship their own copy. Quark does not
use an identity server, so email invites are not available.

## Serve

```bash
npm ci && npm run build   # output in build/
```

Copy `build/` to the web root, put `config.json` next to `index.html` (not in
`static/`). Server must: SPA-fallback unknown paths to `index.html`
(`try_files $uri $uri/ /index.html;`), serve `.wasm` as `application/wasm`,
send `Cache-Control: no-cache` for `sw.js`, `index.html`,
`_app/version.json`, `config.json` (else browsers keep old builds).
CSP is a build-time `<meta>` in `index.html` (`svelte.config.js`); don't add a
stricter server CSP header on top — both apply.

## config.json

Fetched at start (cached copy first, refreshed in background; edits apply on
second reload). All keys optional; invalid values ignored. See
`config.example.json` and `src/lib/runtimeConfig.ts` for the full list.

| Key                         | Default                        | Notes                                                                      |
| --------------------------- | ------------------------------ | -------------------------------------------------------------------------- |
| `default_homeserver`        | `https://matrix.org`           | Pre-filled on sign-in; `.well-known` delegation works                      |
| `disable_custom_homeserver` | `false`                        | Locks homeserver field (convenience, not security)                         |
| `push_gateway_url`          | unset = off                    | Sygnal notify endpoint, must be `https://`                                 |
| `webpush_vapid_public_key`  | unset = off                    | `""` also off                                                              |
| `webpush_app_id`            | `com.fatihertem.quark.webpush` | Must match Sygnal `webpush` app id                                         |
| `update_check`              | `true`                         | Web update banner vs GitHub releases                                       |
| `klipy_api_key`             | built-in public key            | GIF picker                                                                 |
| `appearance`, `home_links`  | none                           | Defaults until user picks own in Settings; keys in `appearanceDefaults.ts` |

Push is **off by default** in this fork: no gateway URL or VAPID key is baked
into `src/lib/push.ts`/`webPush.ts`. Set them via `config.json` above or at
build time with `VITE_PUSH_GATEWAY_URL` / `VITE_VAPID_PUBLIC_KEY`.

## Push (Sygnal)

Three paths: foreground (in-app, no gateway), background PWA (Sygnal
`webpush`), background/killed Android (Sygnal `gcm`/`fcm_v1` via FCM; or
UnifiedPush via a distributor app like ntfy, no Sygnal/Firebase needed).
Verify any path in Settings > Debug Info (shows compiled gateway, permission,
and pushers the homeserver actually has). Logout deletes pushers; per-user off
= never grant notification permission.

Web push:

```bash
npx web-push generate-vapid-keys
node scripts/gen-vapid.mjs <private-key>   # -> vapid_private_key.pem for Sygnal
```

Sygnal `sygnal.yaml` (webpush app id must match `webpush_app_id`; coexist with
the Android `gcm` app):

```yaml
apps:
    com.fatihertem.quark.webpush:
        type: webpush
        vapid_private_key: /etc/sygnal/vapid_private_key.pem
        vapid_contact_email: admin@example.org
```

Android FCM: create Firebase project, add Android app
`com.fatihertem.quark`, put `google-services.json` in
`android/app/google-services.json` (build enables FCM only if present), give
Sygnal a `gcm` app (`api_version: v1`, service account file), build with
`VITE_PUSH_GATEWAY_URL="https://<sygnal>/_matrix/push/v1/notify"`, then
`npm run build && npx cap sync android`. Note: a gateway URL containing
`sygnal.example.com` is treated as "not configured" (push off sentinel).

Calls need no Quark config: LiveKit SFU is discovered from the homeserver's
`.well-known` (`org.matrix.msc4143.rtc_foci`).

## Security

Report vulnerabilities via GitHub Issues or to the authors privately.

- **Threat Model:** Quark protects against remote homeservers and other users.
  It does not protect against a compromised local machine or a malicious
  homeserver admin who can modify the client's static files.
- **Sandboxing:** Room widgets run in sandboxed iframes. Electron main-process
  access is gated by `isMainSender` checks.
- **Privacy:** No telemetry or third-party analytics. Push is only enabled if
  explicitly configured.

## Network

Quark only connects to:

- Your **Homeserver** (and any homeserver it federates with for media).
- **GitHub** (`api.github.com`) for update checks (optional).
- **Klipy** (`api.klipy.co`) for the GIF picker (optional).
- Your **Push Gateway** (Sygnal) if configured.
- **LiveKit** SFU for calls (discovered via homeserver).
