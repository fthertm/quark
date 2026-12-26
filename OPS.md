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

`release.yml` deploys `web-build` to the `quark` Worker, configured by
`wrangler.jsonc` (SPA fallback, custom domain) and `static/_headers` (cache
headers). Repository secrets:

- `CLOUDFLARE_API_TOKEN`: Workers Scripts edit, plus Workers Routes and DNS
  edit for the custom domain
- `CLOUDFLARE_ACCOUNT_ID`
- `WEB_CONFIG_JSON`: optional `config.json` contents, written into `build/`
  before deploy

The deploy runs before the GitHub release is created, so a failed deploy blocks
the release and is retried by the next push. To deploy manually, run
`npm run build`, add `build/config.json` if needed, run
`node scripts/split-deepfilter-wasm.mjs build`, then run `wrangler deploy`.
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
| `push_gateway_url`          | unset = off                    | Sygnal notify endpoint, must be `https://`                                             |
| `webpush_vapid_public_key`  | unset = off                    | `""` also off                                                                          |
| `webpush_app_id`            | `com.fatihertem.quark.webpush` | Must match Sygnal `webpush` app id                                                     |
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
- **Sandboxing:** Electron main-process access is gated by `isMainSender` checks.
- **Privacy:** No telemetry or third-party analytics. Push is only enabled if
  explicitly configured.

## Network

Quark only connects to:

- Your **Homeserver** (and any homeserver it federates with for media).
- **GitHub** (`api.github.com`) for update checks (optional).
- **Klipy** (`api.klipy.co`) for the GIF picker (optional).
- Your **Push Gateway** (Sygnal) if configured.
- **LiveKit** SFU for calls (discovered via homeserver).
