# Security policy

## Report a problem

Use GitHub's private security advisory on the repository
(`Security` tab → `Report a vulnerability`). Do not open a public issue for a
vulnerability. Include the version, the platform (web, Windows, Android), what
you did, what happened, and what you expected.

You get an answer within 7 days. A confirmed problem in the current release gets
a fix in the next release, and the advisory is published after the release.

## Supported versions

Only the latest release is supported. There are no backports to older versions.

## What the client protects

- Message content in encrypted rooms: the Matrix JS SDK encrypts and decrypts
  locally. The homeserver sees room ids, sender, timestamps and event sizes.
- Push payloads: the client asks for `event_id_only`, so a push gateway sees ids,
  not message text. No push gateway is configured by default (see
  [SELF_HOSTING.md](SELF_HOSTING.md)).
- Link previews: fetched by the device, not by a server. Every address is
  resolved and checked before the request goes out, and redirects are followed
  one hop at a time.
- Widgets: refused when the URL is not http(s), is on the app's own origin, or
  points at loopback, a private or a link-local address.

## Known limits

These are design decisions, not hidden behaviour. Read them before you deploy.

- **Web build tokens.** In a browser, the access token is in `localStorage` and
  in the service worker's storage. Any script that runs in the app's origin can
  read it, and so can anyone with access to the device profile. The desktop and
  Android builds keep the same registry plus the token in native storage, but
  the store is not encrypted at rest yet.
- **No app lock.** There is no password or biometric lock screen.
- **GIF picker.** The KLIPY public key in the build is not a secret; a
  self-hoster can use their own. Searches go to KLIPY.
- **Update check.** The desktop and web builds ask the GitHub release API for
  the latest version. Set `update_check: false` in `config.json` to stop it.
- **CSP for your own host.** The build carries a `<meta>` policy. If your server
  also sends a `Content-Security-Policy` header, both apply and the stricter one
  wins. See [SELF_HOSTING.md](SELF_HOSTING.md).

## What leaves the device

Every host the client can contact, and what that host learns, is listed in
[NETWORK.md](NETWORK.md). A change that adds a new endpoint must add a row there.
