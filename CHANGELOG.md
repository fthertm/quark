# Changelog

Human-readable release notes. The `## v<version>` section for the released version is pulled into
the GitHub release body automatically (see `.github/workflows/release.yml`); the auto-generated
commit list is appended below it.

**Latest release: Quark v0.9.0**.

## v0.9.0

### Push

- Simplify push to FCM (Android) + Web Push (PWA) via Cloudflare Worker only
- Remove UnifiedPush (ntfy/NextPush), Sygnal gateway, iOS sideload push (Bark/ntfy/PWA)
- Update NotificationSettings: FCM status, Web Push enable/disable, remove UnifiedPush/ios selectors
- Update DebugSettings/PushDiagnostics: show gateway URL, pusher status per platform
- Move deep link parsing to platform-agnostic `src/lib/utils/deepLink.ts`

### UI/UX

- Add compact link previews
- Add disappearing messages (MSC3026) with server support detection
- Add rich text composer toggle
- Add starred messages
- Add mobile formatting toolbar (mobile messaging parity)
- Add Enter key sends message (mobile parity)
- Add mobile messaging parity: swipe right to reply, double-tap to react
- Add thread presentation, reply preview, username click, emote size, caption position settings
- Overhaul MemberList with search, collapsible sections, rich presence, inline actions
- Message spacing, media gallery, nested spaces, i18n

### Sync & Reliability

- Add sliding sync stuck monitor for incognito tab restore
- CI: add GitHub Actions workflow for check, lint, test on push

### Config

- Update domain from quark to chat
- Sync dependencies and workspace settings

## v0.8.0

- Show camera and screen share icons in voice channel call cards
- Show image captions and custom emoji in Android notifications and reply quotes
- Improve call cards and camera selection for multi-device voice calls
- Fix direct call links, message edits, gallery GIFs, unread state, scrolling, and image previews
- Improve phone switch, sidebar, skeleton, and shared dialog layouts
- Improve startup and message performance
- Secure private account data storage and fix Android notification build duplicates
- Restore release bundle and Android build reliability

## v0.7.0

- Make settings switches larger and visible when off on phones
- Improve phone layouts, touch targets and grouped-list corners
- Fix Markdown spacing, mention highlighting, image scaling and pinned-message controls
- Keep accounts signed out after leaving the page and scope OAuth pending attempts
- Encrypt pending OAuth state in session storage and fix PPMd compression overflow
- Remove an account's stored data when leaving the device
- Erase signed-out account vault data and delete old notification pictures on startup
- Remember room-key recipients and improve encrypted room key backfill
- Stage shared Android files only from other apps
- Open Electron call windows only from the app's own page
- Improve the home landing favicon and stable direct-message avatars
- Improve push delivery retries and Cloudflare gateway health reporting
- Keep browser push subscriptions active when signing out of one of multiple accounts
- Limit push requests and fix Cloudflare VAPID key encoding

## v0.6.3

- Validate rich presence button URL scheme before opening (block `javascript:`)
- Reject replayed SSO loginTokens after redemption
- Never store OAuth pending attempts under a shared bare key, and clear signed-out attempts on completion
- Cap general attachment download size at 50 MiB
- Redact `mxc://` URIs from captured logs

## v0.6.2

- Stop restoring signed-out accounts from the local backup and pin the OAuth token endpoint
- Scope SSO sign-in attempts and plugin settings per account
- Clear the active-session heartbeat on logout, account switch and device removal
- Serialize plugin enable/disable so disabled plugins stop receiving events
- Rate-limit repeated inbound file transfer requests
- Cap HEIF, tracker and legacy index block sizes before decoding
- Honor the call sounds setting for other people's soundboard sounds
- Merge recent emoji with the server list before saving
- Size-gate progressive image previews and expire homeserver YouTube titles

## v0.6.1

- Replace old home logo with favicon.svg

## v0.6.0

- Add Cloudflare Worker Matrix push gateway (FCM for Android, Web Push/VAPID for browsers)

## v0.5.0

- Remove Adobe Flash (Ruffle) support

## v0.4.0

- Scope storage and OAuth per account, pin well-known origin
- Remove MIDI and JPEG XL support
- Patch npm audit vulnerabilities
- Sync package-lock after removing direct widget dependency
- Remove dead code orphaned by plugin debloat
- Add ARCHITECTURE.md, merge notices into NOTICE, clean ignore files
- Replace web bundle signing key

## v0.3.1

- Show picture captions in Android notifications
- Keep SVG pictures sharp in Android notifications
- Close Quark cleanly when installing an update on Windows
- Stop sticker drags triggering long-press actions on mobile
- Mark room read when opened with newest message on screen
- Stop scroll sticking after opening a room from a notification
- Centre inline emoji on text

## v0.3.0

- Sharpen text and edges earlier while a JPEG loads
- Size emoji as Discord does
- Put emoji-only messages back to 36px
- Show emoji-only media captions at large size

## v0.2.1

- Keep camera button working during codec switches
- Show call card in an open room when a call starts
- Play YouTube videos and load maps on self-hosted Quark
- Ignore opencode.json
- Remove local plugin loading

## v0.2.0

- Add popular built-in theme presets
- Remove dead widget code
- Remove remote plugin repo feature
- Add builtin member-presence plugin
- Port emoji stealer and repo themes as built-ins
- Remove widgets integration and live games

## v0.1.0

First release under Quark's own versioning, independent of upstream Zam. Quark is a private
Discord-like Matrix client for a small friend group: static SvelteKit SPA (no SSR), Svelte 5 +
TypeScript, matrix-js-sdk + livekit-client. Ships as web/PWA, Windows desktop (Electron), and
Android (Capacitor).

- Remove iOS platform
- Remove unused platforms (Docker, Flatpak, AltStore, F-Droid)
- Remove Discord and Telegram integrations
- Remove extra locales (keep English and Turkish only)
- Remove outdated docs
- Update config and build files
