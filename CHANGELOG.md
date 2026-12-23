# Changelog

Human-readable release notes. The `## v<version>` section for the released version is pulled into
the GitHub release body automatically (see `.github/workflows/release.yml`); the auto-generated
commit list is appended below it.

**Latest release: Quark v0.2.0**, built on upstream Zam `v1.69.11`. The history of the upstream
project (Zam `v1.68.2` to `v1.69.11`) is kept unchanged in
[CHANGELOG-UPSTREAM.md](CHANGELOG-UPSTREAM.md).

## v0.2.0

Quark is now in step with upstream Zam `v1.69.11`. Every upstream commit after `v1.68.2` is
merged, so the tree is the upstream client with the Quark name, the Quark security fixes and the
Quark build metadata. The upstream release notes for `v1.68.3` to `v1.69.11` are in
[CHANGELOG-UPSTREAM.md](CHANGELOG-UPSTREAM.md).

✨ **New from upstream**

- **Room list sections fold.** Favourites, Rooms, Direct messages and the other headings collapse
  when you click them, with a dot for hidden unread messages.
- **Calls in the chat.** The ongoing call card shows the pictures of the people in the call, and a
  DM's picture or name opens the profile card.
- **Search and notifications without a room.** Home, space overviews, pending invites and new DMs
  have search and notifications, and message search offers this room, this space or all rooms.
- **Multi-select messages**, a Home screen with an overview setting, and subspace buttons on the
  space overview.
- **Themes from plugin repositories**, per-theme custom CSS and compressed theme codes; the global
  custom CSS box is retired.
- **Metered network updates.** On mobile data Quark offers an update with a Download button instead
  of fetching it. Settings > About has the switch.
- **Audio and video work in more places.** WebM with sound on iOS, screen share sound on macOS and
  PulseAudio, camera plus share over H.264, and encrypted media of any size streams while it
  downloads.
- **Lower memory use.** Message search frees its codec when idle, and the desktop app cleans up
  while its window is open and unused.
- **Default appearance for self-hosters.** `config.json` can set the default theme, appearance
  settings and home page links. See `SELF_HOSTING.md`.

🔒 **Security**

- **Main-process IPC comes from the main frame only.** The handlers that save files, fetch link
  previews, call the native vault and start the updater now check the sending frame
  (`isMainSender` in `electron/serverGuards.cjs`). A room widget is an iframe in the same
  renderer, so the old `event.sender` check alone would have let it through.
- **The dependencies that guard the app are current.** `ws` is 8.23.4 (a local process could
  exhaust the desktop app's memory through its loopback servers) and DOMPurify is 3.5.2, above the
  advisory range.
- **Widget URLs are gated where they are built.** `buildWidgetUrl` returns null unless the result
  is http(s), and `isUnsafeWidgetUrl` also refuses the trailing-dot forms of loopback and private
  addresses (`http://localhost./`, `http://127.0.0.1./`), which the host check used to miss.
- **A hostile test suite runs in CI.** `src/lib/utils/hostileClient.test.ts` sends 41 hand-written
  payloads and 1,500 random tag-soup payloads through the real sanitizer and checks the output as
  DOM, then attacks the widget, mxc, media-token, link, sign-in, static-path and IPC gates. The
  results and the open items are in [SECURITY-AUDIT.md](SECURITY-AUDIT.md).
- The 0.1.0 fixes stay in place: no third-party push gateway fallback, widget URLs refused on
  loopback and private addresses, the sign-in window refuses cloud metadata addresses, and saved
  files carry the Windows Mark-of-the-Web or the macOS quarantine attribute.
- Upstream's own hardening is included: per-widget media consent, no forged-creator bypass,
  data-aware widget approvals, and no automatic grant of every web permission to widget frames.

🔧 **Changed**

- **Version 0.2.0.** `package.json` and the Android `versionName` are `0.2.0`. The Android
  `versionCode` keeps its base of 17000, so the update installs over 0.1.0.
- **The 0.1.0 removals are undone.** Discord and Telegram integrations, Docker files, the F-Droid
  metadata, the Flatpak packaging, the iOS app and its push companion app, the bundled Ruffle,
  flash sandbox and soundfont assets, and the extra UI languages are back, because upstream's new
  code and release workflow use them. Turkish is added to the language list
  (`src/lib/i18n/manifest.ts`).
- **Release workflow** is upstream's again, including the macOS, iOS and F-Droid jobs. The nightly
  workflow that mirrored the upstream repository stays deleted.
- **Dead script.** `scripts/scroll-smoothness.js`, which nothing called, is deleted again.

📄 **Licence and attribution**

- The licence stays GPL-3.0-only. `NOTICE` names the upstream project and its authors.

⚠️ **Known limits of this release**

- The upstream release notes mention features this fork cannot check here: iOS sideloaded push,
  the AltStore source, macOS packaging and APNs relays. They are carried in the tree because the
  upstream commits need them, but they were not built or run.
- The room-switch performance work from the review notes is still open.

---

## v0.1.0

First release under the Quark name. Quark is a fork of
[Zam](https://github.com/az4521/zam), taken from upstream `v1.68.2` and rebranded. It is the same
Matrix client, with a smaller build and without the parts that belonged to the upstream project.

🔒 **Security**

- **No third-party push gateway.** `src/lib/push.ts` had a fallback host for the push gateway, so a
  build with no configuration registered pushers at another project's server. The fallback is
  gone: push needs `VITE_PUSH_GATEWAY_URL` (or `push_gateway_url` in `config.json`), and with
  neither, no pusher is registered. The docs changed with it.
- **Widget URLs on the local network.** A room widget could point at `127.0.0.1`, a LAN or a
  link-local address, so a room event could make the client probe the user's own machine and
  router. `isUnsafeWidgetUrl` now refuses loopback, private, link-local and `.local` hosts.
- **Sign-in window and cloud metadata.** The sign-in URL guard accepted link-local addresses. It
  now refuses `169.254.0.0/16` (the cloud metadata service) and the metadata host names.
- **Saved files carry the internet mark.** Files written by "save to downloads" now get the
  Windows Mark-of-the-Web or the macOS quarantine attribute, like a browser download.

🔧 **Changed**

- **Name and identity.** The app is Quark everywhere: window title, package name `quark`, desktop
  `appId` `com.fatihertem.quark`, Android `applicationId` `com.fatihertem.quark`, release
  artifacts and store metadata.
- **Version.** The version starts again at `0.1.0` and follows semver from here. The version is
  read from `package.json`, so the Android `versionName` is `0.1.0` too. The Android `versionCode`
  starts at 17000, above the highest code of the builds before the fork (16904), so a Quark build
  installs over an old one instead of being refused as a downgrade.
- **Package metadata.** `package.json` now has `description`, `author`, `license`, `repository`,
  `homepage` and `bugs`. The package stays private: it is not published to npm.

🗑️ **Removed**

- Discord and Telegram integrations.
- The identity server support.
- The extra UI languages. English and Turkish stay; the removed locales were machine translated.
- Docker files, the F-Droid metadata and the iOS Capacitor project.
- The iOS push companion app and its setup notes.
- The release workflow is limited to Windows, Android and manual dispatch.
- The nightly workflow that mirrored the upstream repository into this one.
- `scripts/scroll-smoothness.js`, which nothing called.

📄 **Licence and attribution**

- The fork keeps the upstream licence, GNU GPL v3. `NOTICE` records the upstream project and the
  copyright of its authors. `LICENSE` is unchanged.
- `THIRD_PARTY_NOTICES.md` now says that Quark is a fork of Zam.

📚 **Docs**

- `README.md` no longer points at an upstream Flatpak repository that does not exist, and has a
  copyright and licence section.
- `SELF_HOSTING.md` ships `config.example.json` as a copyable example of the optional
  `config.json`.
- `SECURITY.md` says how to report a problem and what the threat model is.
- `NETWORK.md` lists every host the client talks to and what each one learns.
