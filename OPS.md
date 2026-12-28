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

### Cloudflare Workers

The Worker also serves the Matrix push gateway at
`/_matrix/push/v1/notify` (`src/push-gateway.ts`); `wrangler.jsonc` routes that
path and `/health` to the Worker script while the rest stays static assets. The
gateway fails closed until `PUSH_ALLOWED_IPS` or `PUSH_TOKEN` is configured.
See [Push](#push-cloudflare-worker-gateway).

GitHub repository secrets and variables (source of truth; `release.yml`
uploads the Worker secrets listed below to Cloudflare before deploying):

- `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`,
  `ANDROID_KEY_PASSWORD`: Android signing (already needed for APKs)
- `QUARK_BUNDLE_SIGNING_KEY`: signed web bundle for Electron updates
- `GOOGLE_SERVICES_JSON_BASE64`: base64 of `android/app/google-services.json`
  (Android FCM)
- `CLOUDFLARE_API_TOKEN`: Workers Scripts edit, plus Workers Routes and DNS
  edit for the custom domain
- `CLOUDFLARE_ACCOUNT_ID`
- `WEB_CONFIG_JSON`: optional `config.json` contents, written into `build/`
  before deploy
- `FCM_SERVICE_ACCOUNT_JSON`: Firebase service account JSON for FCM HTTP v1
- `VAPID_PRIVATE_KEY`: raw base64url VAPID private key
- `VAPID_CONTACT_EMAIL`: required for Web Push (becomes `mailto:` if bare email)
- `PUSH_TOKEN`: optional query token for the notify endpoint
- `PUSH_ALLOWED_IPS`: optional comma-separated homeserver egress IPs; both
  mechanisms apply when both token and IPs are configured
- `PUSH_ALLOWED_ENDPOINT_HOSTS`: optional extra Web Push hosts, comma-separated;
  a leading `*.` matches subdomains. A browser on an unlisted host gets no push
  until the host is added; the Worker log names it
- `FCM_APP_ID` / `WEBPUSH_APP_ID`: optional app id overrides
- repository variables `PUSH_GATEWAY_URL` and `VAPID_PUBLIC_KEY`: baked into
  the web build and APK by `release.yml`

Unset optional Worker secrets are skipped, leaving any existing Worker value
unchanged. No Cloudflare dashboard or `wrangler secret put` setup is needed:
the `deploy` job syncs them from GitHub Actions secrets to the `quark` Worker
with `wrangler secret put` before `wrangler deploy`.

The deploy runs before the GitHub release is created, so a failed deploy blocks
the release and is retried by the next push. To deploy manually, run
`npm run build`, add `build/config.json` if needed, run
`node scripts/split-deepfilter-wasm.mjs build`, then run `npx wrangler deploy`.
The split step is required because the DeepFilterNet3 wasm is larger than the
25 MiB Cloudflare Workers static-asset limit; the deploy job does it on the
downloaded artifact before deploying.

## config.json

Fetched at start (cached copy first, refreshed in background; edits apply on
second reload). All keys optional; invalid values ignored. See
`config.example.json` and `src/lib/runtimeConfig.ts` for the full list.

| Key                         | Default                        | Notes                                                                                  |
| --------------------------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| `default_homeserver`        | `https://matrix.org`           | Pre-filled on sign-in; `.well-known` delegation works                                  |
| `disable_custom_homeserver` | `false`                        | Locks homeserver field (convenience, not security)                                     |
| `push_gateway_url`          | unset = off                    | Push gateway notify endpoint (Cloudflare Worker or Sygnal), must be `https://`         |
| `webpush_vapid_public_key`  | unset = off                    | `""` also off                                                                          |
| `webpush_app_id`            | `com.fatihertem.quark.webpush` | Must match the gateway's web push app id                                               |
| `update_check`              | `true`                         | Web update banner vs GitHub releases                                                   |
| `klipy_api_key`             | built-in public key            | GIF picker                                                                             |
| `appearance`                | none                           | Default theme/appearance until the user picks their own; see [Appearance](#appearance) |
| `home_links`                | none                           | Links shown on the home page; see [Home page links](#home-page-links)                  |

### Appearance

`appearance` sets what users see until they choose something else in Settings.
Their own choice always wins, on every device their settings sync to, and
changing a default later only affects users who never touched that setting.

```json
{
    "appearance": {
        "theme": "dark",
        "language": "en",
        "right_align_own_messages": true,
        "bubble_all_messages": false,
        "highlight_mentions": true,
        "show_name_colors": true,
        "keep_room_list_open": false,
        "room_list_style": "classic",
        "split_home_dms": false,
        "open_overview_on_click": false,
        "interface_scale": 100,
        "message_text_scale": 100,
        "message_font": "system",
        "time_format": "12h",
        "date_format": "default",
        "custom_date_pattern": "yyyy-MM-dd",
        "always_absolute_dates": false,
        "reduce_motion": false
    }
}
```

| Key                        | Values                                                   | Without it             |
| -------------------------- | -------------------------------------------------------- | ---------------------- |
| `theme`                    | `"dark"`, `"light"`, `"amoled"` or a `quark-theme:` code | `"dark"`               |
| `language`                 | a language code such as `"en"` or `"tr"`                 | the browser's language |
| `right_align_own_messages` | `true`/`false`                                           | `false`                |
| `bubble_all_messages`      | `true`/`false`                                           | `false`                |
| `highlight_mentions`       | `true`/`false`                                           | `true`                 |
| `show_name_colors`         | `true`/`false`                                           | `true`                 |
| `keep_room_list_open`      | `true`/`false`                                           | `false`                |
| `room_list_style`          | `"channels"` or `"classic"`                              | `"classic"`            |
| `split_home_dms`           | `true`/`false`                                           | `false`                |
| `open_overview_on_click`   | `true`/`false`                                           | `false`                |
| `interface_scale`          | percent, 75 to 150                                       | `100`                  |
| `message_text_scale`       | percent, 80 to 200                                       | `100`                  |
| `message_font`             | `"system"`, `"inter"` or `"atkinson"`                    | `"system"`             |
| `time_format`              | `"12h"` or `"24h"`                                       | `"12h"`                |
| `date_format`              | `"default"`, `"iso"`, `"dmy"`, `"mdy"` or `"custom"`     | `"default"`            |
| `custom_date_pattern`      | a pattern such as `"d MMM yyyy"`, for `"custom"`         | `"yyyy-MM-dd"`         |
| `always_absolute_dates`    | `true`/`false`                                           | `false`                |
| `reduce_motion`            | `true`/`false`                                           | `false`                |

Invalid values are ignored (that key keeps its default) rather than breaking
the client. The full validation is in `src/lib/appearanceDefaults.ts`.

### Home page links

`home_links` adds a Links section to the home page (shown when no room is
open), for your website, webmail or anything else you host:

```json
{
    "home_links": [
        { "name": "Website", "url": "https://example.org", "icon": "🌐" },
        { "name": "Mail", "url": "https://mail.example.org", "icon": "✉️" }
    ]
}
```

`url` must be a full `http://` or `https://` address. `icon` is an emoji and
can be left out. Up to 24 links are shown, in the order given, and they open
in a new tab. Validation is in `src/lib/homeLinks.ts`.

### When changes apply

The client fetches `config.json` at start. The first visit waits for it;
after that the last copy applies immediately and a fresh one is fetched in the
background, so an edit takes effect on the second reload. Offline starts use
the last copy.

Push is **off by default** in this fork: no gateway URL or VAPID key is baked
into `src/lib/push.ts`/`webPush.ts`. Set them via `config.json` above or at
build time with `VITE_PUSH_GATEWAY_URL` / `VITE_VAPID_PUBLIC_KEY`.

## Push (Cloudflare Worker gateway)

Three paths: foreground (in-app, no gateway), background PWA (Web Push with
VAPID), and background/killed Android (FCM). Android can alternatively use a
UnifiedPush distributor such as ntfy, which needs no gateway or Firebase.
Verify any path in Settings > Debug Info (shows compiled gateway, permission,
and pushers the homeserver actually has). Logout deletes pushers; per-user off
= never grant notification permission.

The `quark` Worker handles `POST /_matrix/push/v1/notify` (`src/push-gateway.ts`):
FCM HTTP v1 for app id `com.fatihertem.quark`, Web Push (RFC 8291 `aes128gcm` +
VAPID) for `com.fatihertem.quark.webpush`. It accepts only configured HTTPS push
service hosts for Web Push subscriptions and rejects stale pushkeys.

Setup:

1. Firebase project -> add Android app `com.fatihertem.quark`; download
   `google-services.json`, set GitHub secret `GOOGLE_SERVICES_JSON_BASE64` to
   `base64 -w0 android/app/google-services.json` (release APK only enables FCM
   when this file is present).
2. Firebase project settings -> service accounts -> generate a private key
   JSON; set GitHub repository secret `FCM_SERVICE_ACCOUNT_JSON` to its
   contents (`project_id` is read from the JSON; FCM API v1 must be enabled).
3. Web Push: `npx web-push generate-vapid-keys`. Set GitHub repository secrets
   `VAPID_PRIVATE_KEY` to the private key and `VAPID_CONTACT_EMAIL` to your
   contact email, and GitHub repository variable `VAPID_PUBLIC_KEY` to the
   public key. `node scripts/gen-vapid.mjs <private-key>` prints the derived
   public key to verify they match; the Worker derives the same public key
   from the secret and uses it in VAPID `k=`.
4. Set GitHub repository variable `PUSH_GATEWAY_URL` to
   `https://quark.fatihertem.com/_matrix/push/v1/notify?token=<PUSH_TOKEN>`
   (or without the query when using `PUSH_ALLOWED_IPS`).
5. Lock down the Worker notify endpoint: set GitHub repository secret
   `PUSH_TOKEN` to a random value and include the same value in the gateway
   URL, or set GitHub repository secret `PUSH_ALLOWED_IPS` to the homeserver's
   egress IPs (comma-separated). If both are set, both must match; with
   neither, the Worker returns 503. The notify endpoint is unauthenticated per
   the Matrix spec; the Worker limits requests to about 1200 a minute per IP
   and Cloudflare location (`wrangler.jsonc`), including health checks. Notify
   requests can contain up to 49 devices to stay within the Workers Free
   subrequest budget. This shields FCM and push services, not the Worker's
   daily request quota, so also consider a Cloudflare WAF rate-limit rule. A query
   token is visible in the public web bundle / APK; the IP allowlist is
   stronger when the homeserver has fixed egress IPs.
6. Store all Worker configuration in GitHub repository secrets as listed under
   Cloudflare Workers above. The `deploy` job runs `wrangler secret put` for
   each non-empty value, then deploys the Worker; `release.yml` also passes
   `PUSH_GATEWAY_URL` and `VAPID_PUBLIC_KEY` to `VITE_PUSH_GATEWAY_URL` and
   `VITE_VAPID_PUBLIC_KEY`. Updating a secret after the release needs a new
   release/tag or a manual `wrangler deploy` run.

`GET /health` answers 200 when an access rule is set and the configured keys
load, otherwise 503. Settings -> Debug shows the result.

For manual local builds use
`VITE_PUSH_GATEWAY_URL="https://quark.fatihertem.com/_matrix/push/v1/notify?token=..." VITE_VAPID_PUBLIC_KEY=... npm run build`.
A gateway URL containing `sygnal.example.com` is treated as "not configured"
(push off sentinel). `config.json` overrides `push_gateway_url`,
`webpush_vapid_public_key` and `webpush_app_id` for the web/PWA only; Android
and Electron ignore it, so keep the build-time values set for APKs.

Sygnal remains an alternative if you already run it; configure its `gcm` app
(`api_version: v1`, service account) and `webpush` app (VAPID key) instead of
this Worker.

Calls need no Quark config: LiveKit SFU is discovered from the homeserver's
`.well-known` (`org.matrix.msc4143.rtc_foci`).

## Security

Report vulnerabilities via GitHub Issues or to the authors privately.

- **Threat Model:** Quark protects against remote homeservers and other users.
  It does not protect against a compromised local machine or a malicious
  homeserver admin who can modify the client's static files.
- **Sandboxing:** Electron main-process access is gated by `isMainSender` checks.
- **Privacy:** No telemetry or third-party analytics. Push is only enabled if
  explicitly configured.

## Network

Quark only connects to:

- Your **Homeserver** (and any homeserver it federates with for media).
- **GitHub** (`api.github.com`) for update checks (optional).
- **Klipy** (`api.klipy.co`) for the GIF picker (optional).
- Your **Push Gateway** (Cloudflare Worker or Sygnal) if configured.
- **LiveKit** SFU for calls (discovered via homeserver).
