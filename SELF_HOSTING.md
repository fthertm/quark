# Self-hosting Quark

Quark's web client is a folder of static files. Serve it from your own domain (for
example `chat.example.org`, next to your homeserver) and point it at your own
homeserver and push gateway with a `config.json`, without rebuilding. The
desktop and Android apps are not affected by any of this: they ship their own
copy of the client and keep the official settings.

The web build is a folder of [static files](#static-files): copy it into any web
server.

Settings go in [`config.json`](#configjson-reference). Every key is
optional; a missing file or key keeps the built-in default (the official
deployment ships no `config.json`).

## Static files

Build it (Node 22):

```bash
npm ci
npm run build   # output in build/
```

Copy `build/` to your web root and put a `config.json` next to `index.html`.
Your server needs to:

- fall back to `index.html` for unknown paths (`try_files $uri $uri/ /index.html;`
  in nginx);
- serve `.wasm` as `application/wasm`;
- not cache `sw.js`, `index.html`, `_app/version.json` and `config.json` (send
  `Cache-Control: no-cache`), or browsers keep running an old build.

Keep `config.json` out of `static/` if you build from source: it belongs to the
deployment, not the build.

### Content Security Policy

The build carries its CSP in a `<meta>` tag in `index.html` (see
`svelte.config.js`). `connect-src`, `img-src`, `media-src` and `frame-src` are
already open to any host, so your homeserver, push gateway, LiveKit server and
media hosts are allowed without changes. If your server adds its own
`Content-Security-Policy` header, both policies apply, so make sure yours is no
stricter than the meta tag (or leave the header off).

## `config.json` reference

```json
{
    "default_homeserver": "https://matrix.example.org",
    "disable_custom_homeserver": false,
    "push_gateway_url": "https://push.example.org/_matrix/push/v1/notify",
    "webpush_vapid_public_key": "BPx...your-public-key",
    "webpush_app_id": "org.example.quark.webpush",
    "update_check": false,
    "klipy_api_key": "your-klipy-key"
}
```

| Key                         | Type    | Default                                            | What it does                                                                                                                                                                                               |
| --------------------------- | ------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default_homeserver`        | URL     | `https://matrix.org`                               | Homeserver pre-filled on the sign-in screen. A server name with `.well-known` delegation works.                                                                                                            |
| `disable_custom_homeserver` | boolean | `false`                                            | Makes the homeserver field read-only, fixed to `default_homeserver`. A convenience for your users, not a security control: anyone can still use any Matrix client.                                         |
| `push_gateway_url`          | URL     | `https://sygnal.crafty.moe/_matrix/push/v1/notify` | Notify endpoint of the Sygnal gateway that browser (web push) pushers are registered against. See [Push](#push-notifications).                                                                             |
| `webpush_vapid_public_key`  | string  | the official deployment's key                      | VAPID public key matching your Sygnal `webpush` app. `""` or `null` turns web push off. Changing it makes browsers resubscribe on their next start.                                                        |
| `webpush_app_id`            | string  | `com.fatihertem.quark.webpush`                     | `app_id` of the Sygnal `webpush` app.                                                                                                                                                                      |
| `update_check`              | boolean | `true`                                             | Whether the web client compares itself with the latest GitHub release and offers a reload. Set `false` if you update on your own schedule, or users are told about releases your server does not have yet. |
| `klipy_api_key`             | string  | KLIPY's public `web` key                           | Your own [KLIPY](https://partner.klipy.com) key for the GIF picker (memes and clips need one).                                                                                                             |

Invalid values are ignored (that key keeps its default) rather than breaking the
client.

### When changes apply

The client fetches `config.json` at start. The first visit waits for it; after
that the last copy applies immediately and a fresh one is fetched in the
background, so an edit takes effect on the second reload. Offline starts use the
last copy.

## Push notifications

Browser and installed-PWA notifications use the Web Push API through a
[Sygnal](https://github.com/matrix-org/sygnal) push gateway. By default a
self-hosted client registers its pushers with the official gateway
(`sygnal.crafty.moe`), which works, but routes your users' push through a third
party (it sees event and room ids, not message content). To run your own:

1. Generate a VAPID key pair:

    ```bash
    npx web-push generate-vapid-keys
    node scripts/gen-vapid.mjs <private-key>   # writes vapid_private_key.pem
    ```

2. Add a `webpush` app to your Sygnal `sygnal.yaml`. The app id must match
   `webpush_app_id`:

    ```yaml
    apps:
        org.example.quark.webpush:
            type: webpush
            vapid_private_key: /etc/sygnal/vapid_private_key.pem
            vapid_contact_email: admin@example.org
    ```

3. Expose Sygnal over HTTPS and set `push_gateway_url` to
   `https://<sygnal host>/_matrix/push/v1/notify`, `webpush_vapid_public_key` to
   the public key and `webpush_app_id` to the app id.

Your homeserver must be able to reach the gateway URL (it sends the pushes, not
the browser). Users get a pusher the next time they open the client with
notifications allowed. Settings > Debug Info shows the web push state and the
gateway the homeserver actually uses.

The Android app's FCM push needs the app's own Firebase project, so it always
uses the official gateway; it is not affected by `config.json`.
[ANDROID_PUSH_SETUP.md](ANDROID_PUSH_SETUP.md) covers building it with your own.

## Other services

None of these are needed to chat:

- **Calls** use the LiveKit SFU your homeserver advertises in its
  `.well-known` (`org.matrix.msc4143.rtc_foci`). Nothing to set in Quark.
- **GIF search** calls KLIPY directly from the browser (`klipy_api_key`).
- **Update checks and What's New** read this repository's GitHub releases
  (`update_check`).
