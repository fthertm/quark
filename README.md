# Quark

Private Discord-like Matrix client for our friend group. Web/PWA, Windows
(Electron) and Android (Capacitor). Fork of
[az4521/zam](https://github.com/az4521/zam), currently v0.2.0 on upstream
v1.69.11. UI in English and Turkish.

- Web app (installable PWA): https://quark.fatihertem.com/
- Windows and Android downloads: https://github.com/fthertm/quark/releases

## What's in it

**Messaging**

- Discord-flavoured markdown (`**bold**`, `__underline__`, `~~strike~~`,
  `||spoilers||`, code blocks), replies, edits (including `s/old/new/` on your
  last message), deletes, forwarding, reporting
- Threads, reactions, custom emoji + sticker packs, GIF picker (KLIPY), polls
  (create, vote, close), voice messages with a real waveform, location and live
  location sharing on a Leaflet map
- Pinned messages, per-room message search (encrypted rooms too, from an index
  kept on your device), media/files browser, link previews, read receipts and
  typing indicators
- Per-room drafts, JPEG XL images, MIDI attachments, and an offline outbox that
  queues messages sent while disconnected

**Rooms & spaces**

- Spaces with drag-and-drop folders (custom colour per folder), collapsible
  sub-spaces, room directory, join by address, knocking, invites
- Room admin: name/topic/avatar, join rules, history visibility, aliases, power
  levels, kick/ban/unban, room upgrades
- Favourites, low-priority tags and manual room ordering

**Calls**

- Voice + video group calls over MatrixRTC (MSC4143) with LiveKit, screen
  sharing on web and desktop, incoming-call cards, per-participant volume
- On Android, calls keep going in the background, ring over the lock screen,
  and work with Bluetooth headsets, cars and watches
- Needs server-side infrastructure: a LiveKit SFU discovered from the
  homeserver's `.well-known` (`org.matrix.msc4143.rtc_foci`)

**Encryption**

- E2EE via rust-crypto: encrypted rooms and DMs, SAS (emoji) and QR device
  verification, cross-signing, secret storage (4S), key backup and recovery,
  key export/import to a passphrase-protected file
- Encrypted attachments decrypt and display, with the ciphertext hash verified
  before anything is shown; files, images, videos and voice messages sent into
  an encrypted room are encrypted

**App**

- Multi-account (switching reloads the app; every signed-in account still gets
  notifications)
- Push notifications off by default — no default gateway or VAPID key; enable
  via `VITE_PUSH_GATEWAY_URL`/`config.json` (Android FCM or UnifiedPush, or
  PWA web push through Sygnal)
- Sliding sync alongside classic sync, sign in with password, SSO, native OAuth
  / OIDC or QR code from a signed-in device
- Theming — light, dark, true-black AMOLED, plus custom colour presets shared
  by copy-paste code; timestamp formats synced across devices
- Auto-update on Electron and Android; the web build checks on request and
  offers a reload
- Installable PWA, Electron desktop build, Android APK
- Built-in plugins only (slash-fun, double-tap-reply, text-replacer,
  preview-rewriter, message-link-pill, emoji-stealer, member-presence). Plugins
  run with full access — only install ones you trust.

**Does not ship:** iOS, macOS, Linux, Flatpak, F-Droid, Docker, apns-pwa and
AltStore builds; identity-server and email/3PID invites. UI languages are
English and Turkish only.

## Develop

```bash
git clone https://github.com/fthertm/quark.git
cd quark
npm i
npm run dev        # :5173
npm run check      # svelte-check
npm run test       # vitest, run once
npm run build      # static output in build/
npm run format     # prettier
```

Hosting, push and `config.json` keys: see [OPS.md](OPS.md). Working on the code
or syncing upstream: see [AGENTS.md](AGENTS.md).
