0000000000000# Architecture & Design

## What this is

**Quark**, a Discord-like Matrix chat client for a small friend group. It's **SvelteKit + Svelte 5**, builds to static
files, and ships from that one build to three targets: the web, an installable PWA, an **Electron**
desktop app (Windows), and an **Android** app via Capacitor.

> This document describes responsibilities and data flows. It deliberately does **not** inventory
> exports, file sizes or line counts — those drift within days and the previous version of this
> file was wrong about most of them. When you need the current surface of a module, read the
> module.

## Tech stack

- **SvelteKit** with `adapter-static` — no SSR, single static build, SPA fallback `index.html`
- **Svelte 5** runes throughout (`$state`, `$derived`, `$effect`, `$props`, `{#snippet}`) — no
  `svelte/store`
- **TypeScript**, **Tailwind CSS** (Discord-inspired palette), **Vitest** (jsdom)
- **matrix-js-sdk** with the **rust-crypto** E2EE stack
- **livekit-client** for MatrixRTC voice/video
- **marked** + a hand-rolled Discord-flavoured markdown layer, **DOMPurify** for sanitization,
  **@twemoji/api**, **leaflet** (location)
- **Capacitor** (Android) + **electron-builder** (desktop)

iOS, macOS, Linux, Flatpak, F-Droid, Docker, apns-pwa and AltStore builds do not ship. Identity
server and email/3PID invites were removed. UI languages are English and Turkish only.

## Top-level layout

```
src/
  app.html, app.css                  -- app.css also holds the light-theme token block
  routes/
    +layout.svelte, +layout.ts       -- ssr=false, prerender=true; global external-link
                                        interception + Android long-press-to-copy
    +page.svelte                     -- THE route: splash / login / shell switch, session
                                        restore, session-expiry handling
    app/+page.svelte                 -- legacy redirect stub -> "/" (stale bookmarks, cached
                                        PWA start_url)
  lib/
    config.ts                        -- default homeserver per runtime
    push.ts / webPush.ts             -- Android FCM, browser+PWA VAPID web push
    matrix/
      client.ts                      -- THE SDK boundary
      runtime.ts                     -- the client slot + generation counter
      media.ts                       -- upload/send/fetch/decrypt media
      livekitCall.ts                 -- the LiveKit call engine (join/leave, tracks, devices)
      call/                          -- call transports: livekitTransport.ts, transport.ts (CallTransport),
                                        fullMesh/, pluginTransport.ts
      slidingSync.ts                 -- sliding sync connection, lists, room subscriptions
      roomHealing.ts                 -- stub-room state seeding, joined-rooms reconcile
      pluginHost.ts                  -- the plugin host bridge + core composer send
      crypto.ts                      -- the E2EE subsystem (deliberate exception)
      pushRules.ts, notifications.ts -- push-rule helpers, /notifications wrapper
    stores/                          -- the rune stores (see "Stores")
    components/
      layout/                        -- AppShell, LoginView, Splash, sidebars, panels, call UI
      messages/                      -- timeline item, composer, polls, location, voice
      settings/                      -- the settings panels
      ui/                            -- atoms: Avatar, Portal, pickers, Lightbox, toasts, maps
      debug/                         -- DebugPanel (Ctrl+Shift+D)
    utils/                           -- the pure-logic layer, each module with a colocated test
    actions/                         -- focusTrap, longPress, resizeHandle, videoTrack
    audio/                           -- device enumeration, mic/output meters, speaker test
    plugins/                         -- the plugin subsystem: quark host API, loader, registry,
                                        built-in plugins (see "Plugin system")
  push-gateway.ts                    -- Cloudflare Worker entry: Matrix push gateway
                                        (FCM HTTP v1 + Web Push VAPID)
static/                              -- sw.js, manifest.webmanifest, icons, sounds/,
                                        twemoji/
electron/                            -- main.cjs, preload.cjs, serverGuards.cjs
android/                             -- Capacitor shell + custom Java classes
scripts/                             -- gen-vapid.mjs (VAPID key format helper), build/release scripts
svelte.config.js                     -- adapter-static, fallback index.html, prod-only CSP
capacitor.config.ts                  -- appId com.fatihertem.quark, appName Quark, webDir build
```

## Routing

There is **one** auth-gated route.

- **`/`** (`src/routes/+page.svelte`) decides what to render: `Splash` while a stored session is
  being restored, `LoginView` when there is none, `AppShell` once sync is up. It owns session
  restore, the add-account mode (`?add`), and `handleSessionExpired`, which returns to login **in
  place** — no navigation.
- **`/app`** is a redirect stub that `goto("/")`. It exists only for stale bookmarks and cached
  PWA `start_url`s. Nothing new should point at it.

The 3-pane application itself is a component: `src/lib/components/layout/AppShell.svelte`. It
registers every subscriber, owns global keyboard and back-button handling, the mobile drawer, and
all the `init*()` wiring.

## Data flow

```
matrix-js-sdk client (single module-level slot in runtime.ts, re-exported by client.ts)
        |  emits sync / timeline / account-data / receipt / typing / crypto events
        v
client.ts subscriber helpers (onTimelineEvent, onAccountData, onRoomUpdate, onAnyReceiptEvent, ...)
        |  registered in AppShell.svelte onMount, torn down by the returned disposers
        v
$state stores (rooms, messages, notifications, voiceCall, interface, ...)
        |  Svelte 5 reactivity
        v
components re-render
```

**Tick pattern.** SDK objects mutate in place, which Svelte can't observe: the same `Room` object
comes back from `getRoom()` with different contents, so a `$derived` that reads it never re-runs.
Stores therefore expose monotonic counters. An event handler bumps a tick; a component reads it
inside a `$derived` (`const members = $derived((void roomsState.roomsTick, getRoomMembers(room)))`)
so the derived re-runs even though the underlying object identity didn't change. This is the bridge
between the SDK's event-driven model and Svelte's pull-based reactivity, and it is load-bearing —
kick/ban/rename/reaction/decryption refreshes all ride on it.

The counters live next to the state they invalidate: `roomsState.unreadTick`/`roomsTick`,
`messagesState.reactionTick`/`timelineTick` (the latter also swaps a decryption placeholder for
real content when a UTD event decrypts late), `notificationsState.tick`,
`voiceCallState.voiceTick`, `verificationState.verificationTick`, `securityState.securityTick`,
`presenceState.presenceTick`, `liveLocationState.beaconTick`, and `pushRulesState.revision` (same
idea, different name).

**Cost note:** a tick is a global invalidation. Every rendered row re-derives on every sync. Keep
the tick _read_ — that's the correctness part — but make the resulting _write_ conditional when
the derived is expensive.

## The SDK boundary

**`src/lib/matrix/client.ts` is the SDK boundary.** Components and stores call its exported
wrappers; they import matrix-js-sdk _types_ only. It is also the **LiveKit** boundary: the call
engine lives in `livekitCall.ts`, and `client.ts` re-exports its API.

Sanctioned exceptions, all deliberate:

- **`src/lib/matrix/runtime.ts`** — the single client slot and generation counter. Exports,
  among others, `matrixClient`, `getClient()`, `captureClient()`, `ownedClient()`,
  `ownedClientOrThrow()`, and the install/release writers that only `client.ts` calls.
  No Svelte or store imports. `client.ts` re-exports `getClient()` for callers.
- **`src/lib/matrix/crypto.ts`** — the entire E2EE subsystem, sharing the client via `getClient()`.
  Crypto work goes here, not in `client.ts`.
- **`src/lib/matrix/media.ts`** — media upload (including encrypt-on-upload), `sendFile` and
  `sendVoiceMessage`, `mxcToHttp`, authenticated and decrypting media fetch, and room media gallery
  paging. `client.ts` re-exports these names so most callers import from `client.ts` unchanged.
- **`src/lib/matrix/livekitCall.ts`** — the LiveKit side of calls: joining and leaving, SFU
  connections, local mic/camera/screen-share tracks, remote audio and per-participant volume,
  device switching, and the `on*` hooks the call UI binds to. The MatrixRTC membership side (who
  is in which call, call summaries) stays in `client.ts`, which re-exports this module's API.
- **`src/lib/matrix/slidingSync.ts`** — sliding sync: building the connection and its lists,
  growing the room-list window, subscriptions for the viewed and held rooms, and the room-data
  fixes applied before the SDK sees an update. `startSync` in `client.ts` calls
  `buildSlidingSync`; the watchdog and pagination reach the connection through its accessors.
- **`src/lib/matrix/roomHealing.ts`** — rooms sync left broken: state-less stubs get their state
  seeded from `/rooms/{id}/state` and backfilled, and rooms the server lists as joined but the
  store lacks are materialized in place after the first live sync. It pings room lists through
  `notifyRoomUpdate()`.
- **`src/lib/matrix/pluginHost.ts`** — the plugin host bridge. Exports `sendEventContent`
  (also the core composer's send path), `getPlugin*`, `uploadPluginMedia`, `sendPluginMedia` and `sendPluginSticker`, `redactOwnEvent`,
  plugin sync persistence, and the upload-to-send owner guard. Plugins never touch these modules themselves; they call the `quark` host API,
  and only `plugins/hostApi.ts` (per plugin) and `plugins/pluginBoot.ts` (host-level account-data
  sync) translate it into `pluginHost.ts` and `client.ts` wrappers. `client.ts` imports nothing
  from `plugins/`, so the dependency runs one way. See "Plugin system".
- **`src/lib/matrix/pushRules.ts`** and **`notifications.ts`** — small push-adjacent modules that
  import a few SDK enums.
- Two components pull exactly one runtime enum each (`DebugPanel.svelte` → `EventType`,
  `MessageItem.svelte` → `EventStatus`). Tolerated, not a pattern to copy.

Everything else in `src/` imports SDK types only. When adding an SDK capability, add a thin wrapper
in `client.ts` first.

`client.ts` is large and grouped by concern: lifecycle (owns the slot install/uninstall loop),
rooms/spaces, creation/join, display helpers, messages, threads, reactions/receipts/typing, unread
and loud, notifications, push rules, power levels/moderation, room admin, custom emoji/sticker
packs, space layout, MatrixRTC call memberships, live location, and the `on*` subscription helpers (each
returning an unsubscribe function).

**Async ownership.** Anything in `client.ts` that awaits more than once must re-check that it still
owns the client it started with — a stopped client's late callback must not act on its successor's
state. The guard lives in `runtime.ts`: take `const owner = captureClient()` on entry (client plus
generation), then after each await use `ownedClient(owner)` (null once a successor holds the slot) or
`ownedClientOrThrow(owner)`. Lifecycle code in `client.ts` uses the lower-level form of the same
check: `captureOwnership(client, clientGeneration)` then `ownsRuntime(owner, matrixClient,
clientGeneration)` (see `logout`). Many multi-await functions still do neither.

## Stores

All Svelte 5 `$state`, living outside components in `src/lib/stores/`. The ones you'll meet first:

- **`accounts.svelte.ts`** — the multi-account registry, persisted to
  `localStorage["matrix_accounts"]` as `{version, activeUserId, accounts:[{userId, accessToken,
deviceId, homeserverUrl, displayName?, avatarUrl?}]}`. Defensively parsed: a bad version or a
  non-array resets to empty; a dangling `activeUserId` is nulled without dropping the accounts.
- **`auth.svelte.ts`** — an in-memory mirror (`isAuthenticated`, `userId`, `syncState`, `error`, …).
  It persists **nothing** session-shaped; every write delegates to the registry
  (`saveSession`→`upsertAndActivate`, `clearSession`/`expireActiveSession`→`removeAccountById`).
  It owns only `matrix_last_homeserver`.
- **`interface.svelte.ts`** — the central UI slot store. See below.
- **`rooms.svelte.ts`** — spaces, orphan/direct/invited/knocked rooms, active space and room, space
  drill state, space layout, and the two room ticks.
- **`messages.svelte.ts`** — the per-room timeline cache (`byRoom`, a plain object for deep
  reactivity) plus the timeline/reaction ticks.
- **`notifications.svelte.ts`** — the notification inbox, each entry flagged loud (sound-triggering)
  or silent, persisted per account.
- **`settings.svelte.ts`** — the client preference layer: device-global settings and
  account-scoped ones, backed by the `settings:*` localStorage namespace.
- **`toasts.svelte.ts`** — the app's only generic failure surface. New user-visible error paths go
  here rather than inventing another.

Plus focused stores for verification, security status, voice calls, incoming calls, live location
and its map, composer drafts, GIF search, ignored users, presence, push-rule revisions, the update
banner, the profile card, and the dialog-target stores (invite/location/poll).

**Never persist a session key by hand.** `matrix_session` (the pre-multi-account key) is read once
at boot, migrated into the registry, and deleted. Per-account keys are namespaced `${base}:${userId}`
by `src/lib/utils/scopedStorage.ts`, which also adopts and removes the pre-multi-account bare key on
first scoped read.

## The UI slot system

`interfaceState` coordinates **three dismissal slots**, plus `callViewRoomId` (which flips a room
between its timeline and the call UI):

- **`subPage`** — a page layered _inside_ an open modal (the mobile settings drill-down).
- **`modal`** — one `ModalId` at a time (app settings, room settings, quick actions, the various
  context menus, pickers, lightbox, live map, …).
- **`sidebar`** — one `SidebarId` at a time: `members`, `pinned`, `notifications`, `search`,
  `threads`, `media`, and `plugin` (a plugin room-panel; see "Plugin system").

Each slot holds at most one owner, but **the slots are not exclusive of one another** — a sub-page
exists precisely while its modal is also open. `dismissTopmost()` (and therefore Escape, and the
mobile back button) walks them in order: sub-page → modal → sidebar.

**Ownership tokens.** `openModal(id, close)` / `openSidebar(id, close)` return an opaque
`SlotToken`. Two properties make this safe:

1. The slot is released **before** the outgoing owner's `close()` runs, so a close handler executes
   against an empty slot and cannot clobber the incoming owner. Re-entrant closes are no-ops.
2. Holders release with `clearModalIfOwner(token)`, which does nothing if a newer owner has taken
   the slot. A late unmount can therefore never null a slot someone else now owns.

The tokens are module-scope `let`s rather than `$state` fields **on purpose** — teardown paths read
them, and a `$state` read from a tracked scope would register a reactive dependency.

Components **render from the slot** (`{#if interfaceState.modal === "space-menu"}`) and keep only
their associated data (coordinates, target room) local, set just before calling the helper. The
`close` function you pass is what resets that local data, so dismissal works no matter who
triggered it.

## Keyboard and back-button handling

Centralised in **`AppShell.svelte`**: `onWindowKeydown` behind the app's primary
`<svelte:window onkeydown>`. Components do not register global key handlers; only element-scoped,
focus-dependent editor bindings stay local (composer Enter-to-send and autocomplete arrows, modal
Enter-to-submit, picker selection). Two components take a global listener of their own — `CallView`
(its own `<svelte:window onkeydown>`) and `Lightbox` (a `window.addEventListener`, deliberately
arranged not to swallow the back-button `popstate`).

- **Escape** → `dismissTopmost()` (sub-page → modal → sidebar).
- **Ctrl+Shift+D** → toggle the debug panel.
- **Ctrl+E / Ctrl+S / Ctrl+G** → open the emoji/sticker/gif composer picker, when a room with a
  composer is visible.
- **Type-to-focus** — a plain alphanumeric key focuses the composer. Skipped when a modal is open,
  when a sidebar or drawer is open on mobile, or when focus is already in an editable element. It
  does **not** `preventDefault`, so the triggering character lands in the now-focused composer.

Mobile **back button** (`popstate` plus a pushed history "guard" entry, or Capacitor's
`App.backButton` on Android): dismiss the topmost slot → open the left drawer → real back
navigation. A reactive `$effect` keeps the guard entry present whenever there is something to
intercept. For the same reason full reloads (account switch, logout, add account) use
`location.replace` / `goto(..., { replaceState: true })` so they never stack history.

## Subsystems

### E2EE (`src/lib/matrix/crypto.ts`)

The whole encryption stack: rust-crypto init with a per-account IndexedDB prefix, device
verification (SAS emoji and QR) behind a verification controller, cross-signing, secret storage
(4S), and key backup/recovery. Booted from `client.ts` during client creation.

Supporting cast: `stores/verification.svelte.ts` and `stores/security.svelte.ts`,
`utils/{keyBackup,recoveryKey,cryptoStore,encryptionState,eventShield}.ts`,
`settings/SecuritySettings.svelte`, `layout/VerificationModal.svelte`, `messages/EventShield.svelte`.

**Landmine:** the SDK configures room encryption **only from the sync loop**. Any room state we
inject out of band bypasses that, leaving a room the UI calls encrypted that crypto refuses to
encrypt for. `ensureRoomCryptoConfigured(room)` replays the event through the same hook — call it
after any out-of-band state injection, and gate on the encryptor map rather than
`isEncryptionEnabledInRoom()` (the algorithm is persisted, so that call lies).

**Attachments are encrypted in encrypted rooms.** `media.ts` `uploadAttachment` and `sendFile`
encrypt the file on upload (`utils/encryptAttachment.ts`, AES-CTR `v2`, WebCrypto only), upload the
ciphertext without a filename, and send `file` instead of `url`; thumbnails go out as
`info.thumbnail_file`. The room counts as encrypted when its state event or the crypto store says
so (`isRoomEncryptedForSend`, `crypto.ts`), so an attachment is encrypted exactly when its event is.
Incoming and own encrypted media decrypt through `fetchDecryptedAttachmentBlob` (`media.ts`), which
checks the ciphertext hash before anything is shown; encrypted videos play from an object URL.

### Voice/video calls (MatrixRTC + LiveKit)

Real MSC4143 MatrixRTC, not legacy 1:1 WebRTC and not an Element Call widget. Membership is
published as room state through the SDK's `matrixRTC` room session; media rides a
**LiveKit SFU** discovered from an existing member's advertised service URL or the homeserver's
`.well-known` (`org.matrix.msc4143.rtc_foci`), with a JWT obtained from an **lk-jwt-service** via
an OpenID exchange. With no focus configured, we publish on the full mesh instead (see Transports).

UI: `CallView`, `VoiceCallPanel`, `VideoTile`, `ActiveCallBanner`, `IncomingCallCard`,
`CallParticipantMenu`, `ScreenSharePicker`. State: `stores/voiceCall.svelte.ts` and
`stores/incomingCalls.svelte.ts`. Device handling lives in `lib/audio/`, track attachment in
`actions/videoTrack.ts`.

**Transports.** Each member publishes on one transport, the first of its membership's `transports`:
the LiveKit SFU (`livekitTransport.ts`), the full mesh (MSC4575, `call/fullMesh/`, behind the
`CallTransport` interface in `call/transport.ts`), or a plugin transport (`call/pluginTransport.ts`,
see "Plugin system"). A member is received over the transport its membership picks.

### Live location and polls

Live location is MSC3672 beacons with throttled publishes and expiry timers
(`stores/liveLocation.svelte.ts`, `utils/liveLocation.ts`), rendered on real Leaflet maps
(`LocationMap.svelte`, `LiveLocationMapView.svelte`). Polls are MSC3381, parsed and tallied by the
pure `utils/pollContent.ts`, which accepts both stable and unstable poll event names on read.

### Native vault

A small copy of what must survive Chromium storage loss, kept outside Chromium
(`src/lib/nativeVault.ts`, `src/lib/idbMirror.ts`, `src/lib/nativeVaultMemory.ts`). It holds the
account registry (`kvSet("registry")`) and a mirror of each account's rust-crypto IndexedDB pair:
`idbMirror.ts` captures IndexedDB writes and copies the records into the vault. Why: on a full disk
Chromium can delete localStorage or IndexedDB after write errors, which took an account's encryption
store and signed the device out.

The vault is native SQLite on Android (Capacitor `NativeVault` plugin, or `window.ZamVault` in the
hidden push page) and Electron (`window.desktop.vaultCall`, `electron/vault.cjs`). On plain web
`vaultAvailable()` is false and every vault path is a no-op. Restore runs before the engine opens:
`initCrypto` calls `restoreMissingDatabases` before `initRustCrypto`, and the push page does the
same before `StoreHandle.open`, so an empty store is never created over a recoverable one. A restore
shows a toast. Mirroring starts after the engine is ready, and pending changes are flushed on teardown
and in the push page before it reports. Any deliberate wipe (sign-out, `deleteCryptoStore`,
pending-wipe sweep) drops the mirror first, so it cannot come back. Writes not yet flushed when the
process dies are lost; the flush debounce is 2 s (15 s at most).

### Local message index & search

Search for encrypted rooms runs on a per-device IndexedDB index of decrypted messages. The server
can't read them, so `searchLocalIndex` / `searchLocalIndexRooms` scan blocks off the main thread in
`workers/searchIndex.worker.ts` (`utils/searchIndexWorker.ts`, falling back in-process where Workers
are unavailable). Background crawling and automatic peer sync pause on metered connections
(`utils/networkMetered.ts`) unless the user turns `pauseIndexOnMetered` off.

- `matrix/eventIndex.ts` — the IndexedDB store plus crawl/sync (`startEventIndex`, `stopEventIndex`,
  `holdBackfill`, `refreshPrefetchPlan`, `isEventIndexActive`, `indexedRoomIds`).
- `utils/eventIndex.ts` — SDK-free block format (`entryFromEvent`, `searchEntries`, `searchWords`),
  PPMd-compressed by the WASM codec in `native/ppmd-wasm`. Format 3 blocks also carry a per-block
  normalized trigram Bloom filter (`utils/trigramBloom.ts`) and `editMinTs` on the IndexedDB row;
  block pruning skips non-matching Bloom filters and checks `meta` alone for `from:`/`has:` before
  touching `body`.
- `stores/indexBuild.svelte.ts` — the build UI shown in Settings.

Entries carry `h`, a 32-bit FNV-1a hash of the event id, never the full id. Tombstoned (redacted)
entries stay unmatched.

## Plugin system

A first-party plugin subsystem (`src/lib/plugins/`). Plugins are **full-trust JavaScript** — they
run with the same privileges as app code, an Obsidian-style trust model where the safety story is
**consent before code**, not a sandbox. A plugin is a module exporting `onload(quark)` and an optional
`onunload()`; it is written against the **`quark` host API** and never imports `client.ts`,
`localStorage`, or `matrix-js-sdk` directly.

**The interop rule is absolute.** Quark must render everything any Matrix client can send with **zero
plugins installed**. Nothing that _displays_ an inbound event or msgtype (`m.room.message` of any
kind, `m.sticker`, `m.poll`, `m.location`, voice, reactions) may be gated behind a plugin. Only
sender-side / compose UI, local enhancements that degrade gracefully, and non-message tools are
pluginable. The emoji, GIF, and sticker pickers are **core composer UI** that mount app-internal
Svelte components, not plugins.

**The `quark` host API.** `types.ts` is the full contract; `hostApi.ts` builds a per-plugin instance.
It is grouped into namespaces: `commands` (slash commands), `composer` (buttons, "+" actions,
`startReply` / `startEdit` / `insertText`), `messages` (outgoing text and content transforms,
`transformOutgoingFile` for attachments, double-tap handlers, action-menu items, decorators, custom
embeds, `registerRenderer` for custom event types and msgtypes), `room` (header buttons, room
settings tabs), `gifs` (`registerProvider`: a GIF picker tab fed by the plugin), `rooms` (room list
context menu, and mention badges: `addMentionBadge` counts unread mentions that match a predicate on
a colored badge beside the red count, `messages:read` capability), `members` (member list
decorations, profile card buttons and sections), `navigation` (the viewed room, `openRoom`),
`dom` (see below), `shortcuts` (global hotkeys, conflict-checked against core), `ui`
(`openPopover` with an optional accessible `label`, `registerPanel` / `openPanel`, full-window
overlays, app settings pages, `notify`), `events` (a read-only bus with typed payloads,
`PluginEventMap`; encrypted events are handed over once they decrypt), `matrix` (a curated,
boundary-preserving slice of `client.ts` — `sendMessage` [2-arg], `sendEvent` (custom non-state
types), `sendMedia` (encrypts in encrypted rooms), `sendImage` (plaintext only), `sendSticker`,
`react`, state and account data reads and writes (minus the types Quark's own settings, moderation
and crypto own), profiles, presence, and plain room/member/event summaries, never live SDK
objects), `ringtones` (incoming-call ringtones), `call` (`registerTransport`: a call transport beside
the SFU and the mesh), `network` (raw sockets, desktop and Android), `storage` (per-plugin
namespaced key/value), `settings` (schema-driven, see below), and `unsafe` (`getClient()` — the
escape hatch). Every `register` / `add` / `on` returns a **`Disposable`**, and the host tracks all
of a plugin's disposables so disabling it removes exactly its contributions.

**Quark's DOM for plugins** (`pluginDom.ts`). Plugins run in the page, so they could always reach
the DOM; `quark.dom` gives them hooks that don't change with styling:
`data-quark-region` on the app's named parts (app, space-sidebar, room-list, room-header, timeline,
composer, member-list), `data-event-id` / `data-sender` on message rows, `data-user-id` on member
rows, `data-room-id` on room rows. `observe(selector, {added})` runs one shared MutationObserver,
scanned once per frame; `style(el, props)` remembers what it overwrote and restores it on dispose
or unload. Plugins must not remove or move Svelte-owned nodes. A custom-type renderer may only take
types Quark has no view of its own for (`pluginRenderers.ts`); `client.ts` lets those types into
the timeline through `setPluginTimelineTypes`, set by `pluginBoot.ts`, so the dependency still runs
one way.

**The registry** (`registry.ts` plus `stores/plugins.svelte.ts`) is a reactive `$state` store keyed
per plugin, with one array per extension point — commands, composer buttons and actions, message
actions, mention badges, decorators, embeds, GIF providers, header buttons, shortcuts, panels,
outgoing text and content transforms, double-tap handlers, event subscriptions — plus a mutation
tick. Core UI reads `[...core, ...pluginRegistry.x]` and re-derives on the tick. **Core always wins
on a conflict**: a full-trust plugin can never shadow `/ban` or a reserved hotkey, because the merge
drops the colliding plugin entry.

**Two load paths** (`loader.ts` plus `pluginBoot.ts`). Built-in plugins live in
`src/lib/plugins/builtins/` and register directly — the loader just calls the in-app module's
`onload`. Built-in plugins: slash-fun, double-tap-reply, text-replacer, preview-rewriter,
message-link-pill, emoji-stealer, member-presence. Only `hostApi.ts` and `pluginBoot.ts` touch
`client.ts`.

**State and sync.** Per-device state lives in `localStorage["quark_plugins"]` (`pluginPersist.ts` —
which plugins are installed and enabled, their source and repo ref, cached manifest, auto-update
flag); per-plugin settings live under their own namespaced key (`pluginSettingsStore.ts`).

**Settings are schema-driven** (`settingsSchema.ts`, `settingsForm.ts`). A plugin declares fields —
`toggle`, `text`, `number`, `select`, and a **`list`** of records — and the Manager renders a
consistent form (`PluginSettingsForm.svelte`, reached from the gear button). Labels and values render
as escaped text.

**Call transports** (`call/pluginTransport.ts`, `quark.call.registerTransport`, capability
`call:transport`). A plugin carries call media over its own network (I2P, Tor, an overlay) beside the
SFU and the mesh. Quark keeps capture, playback, the call screen, mutes and speaking indicators; the
plugin moves the media.

**Raw sockets** (`pluginSockets.ts`, `socketRules.ts`, `electron/pluginSockets.cjs`, `quark.network`,
capability `sockets`). Desktop and Android only: on the web `quark.network.available()` is false,
and `connectTcp` and `openUdp` throw. The manifest's `sockets` lists the endpoints a plugin may
reach, as `tcp:HOST:PORT` or `udp:HOST:PORT`, with `*` for any host or port.

**Host-rendered plugin HTML is sanitized.** A plugin builds its own DOM inside `ui`, panel and
popover mounts — that is the plugin's own responsibility under the full-trust model — but anywhere
Quark renders HTML _on a plugin's behalf_ it passes through `sanitizeMatrixHtml`: custom-embed markup
via `embeds.ts` `mountEmbed` (`el.innerHTML = sanitizeMatrixHtml(markup)`), and message decorators
render as escaped text, never `{@html}`. Plugin popovers claim a `plugin-popover` modal slot and
plugin room-panels a `plugin` sidebar slot, sharing the UI slot system like core UI.

## Security

- **Untrusted HTML must be sanitized.** Other users' `formatted_body` and reaction keys are
  rendered with `{@html}`; route everything through `sanitizeMatrixHtml()` (DOMPurify with a Matrix
  allowlist) and never `{@html}` a raw reaction key. The plain-text path is safe only because it
  escapes before converting — keep that invariant.
- **A production-only CSP** (`svelte.config.js`) is the backstop. The load-bearing directive is
  `script-src` without `unsafe-inline`. It is applied at build time only, so a dev-server test
  proves nothing about it.
- Never interpolate remote event content into a style string.

## Testing

Vitest under jsdom, with the Svelte plugin loaded so `.svelte.ts` rune stores compile — which means
**stores are unit-testable**, not just plain utils. Tests are colocated as `<name>.test.ts` next to
the module.

The house rule is visible in the ratio: `src/lib/utils/` is overwhelmingly pure modules each with
its own test file, and there are **no component tests at all**. **Extract the logic out of
components and `client.ts` into a pure util, TDD it there, and verify the SDK/UI wiring live.** A
consequence worth naming: component _wiring_ is unproven by the suite, so a mutation to a `.svelte`
file can leave every test green.

## Build & deploy

- `npm run dev` — Vite dev server. `npm run dev:https` serves over HTTPS on 5443, which is what
  service-worker and web-push work needs.
- `npm run build` — static output in `build/`. Deploy anywhere; SPA fallback is **`index.html`**
  (e.g. nginx `try_files $uri $uri/ /index.html;`). This is also the only place the CSP is applied.
  Runtime deployment settings: the web build fetches `/config.json` in the client `init` hook
  (`src/hooks.client.ts`, `src/lib/runtimeConfig.ts`; cached copy first, refreshed in the
  background), before any route module is imported. Getters in `config.ts`, `webPush.ts`,
  `klipy.ts` and `update.ts` prefer it over the build-time defaults. Electron/Capacitor never read
  it. See `OPS.md` for the full `config.json` reference.
- `npm run check` — svelte-kit sync + svelte-check. `npm run test` — Vitest, run-once. `npm run
format` — Prettier. `npm run lint` — `prettier --check .` (no ESLint). It must pass.
- CI (`.github/workflows/release.yml`): a `verify` job runs `check`, `test` and `lint`; the Android
  and desktop build jobs need it to pass.
- `npm run build` also runs guard scripts that fail the build:
    - `scripts/check-no-emdash.mjs`: no em dash (U+2014) in any user-facing string under `src/`
      (comments are fine).
    - `scripts/check-active-session-sync.mjs`: `MAX_FUTURE_SKEW_MS` / `MAX_GRACE_MS` in
      `src/lib/utils/activeSession.ts` are hand-mirrored in `static/sw.js` and the Android
      `MatrixMessagingService.java`; change all three together.
- Android: `npx cap sync android`, then build in Android Studio (`webDir` → `build/`).
- Desktop: `npm run electron:build` (electron-builder).

## Conventions for continuing development

1. **Add SDK capabilities as thin wrappers in `client.ts`.** Components import SDK _types_ only.
   Crypto goes in `crypto.ts`.
2. **Subscribe via the `on*` helpers** and always call the returned unsubscribe in teardown.
3. **When an SDK object mutates in place, bump a tick** and read it inside the relevant `$derived`.
4. **Re-check ownership after every await** in long-lived async work — the captured client
   reference for SDK work, a destroyed flag or a generation counter for component-scoped work
   (media capture especially).
5. **New popups/panels go through the slot system** and render from the slot — no ad-hoc `showX`
   booleans. Pass a `close` that resets your local data, and release with the `*IfOwner` helpers.
6. **New global keyboard shortcuts go in `onWindowKeydown`** in `AppShell.svelte`, not in
   components.
7. **Overlays that could be clipped use `<Portal>`**; desktop popovers use the local `positionMenu`
   action (currently duplicated in the three context-menu components); touch context menus render
   as bottom sheets.
8. **Never call an SDK send/receipt function unguarded inside a tracked `$effect`.** They
   synchronously synthesize local echo and fire app-level listeners, so listener reads become the
   effect's dependencies while listener writes retrigger it — `effect_update_depth_exceeded`, which
   freezes the whole component. Wrap in `untrack()` _and_ make the call idempotent.
9. **Failures must surface.** Optimistic UI updates roll back on rejection, and the error goes to
   the toast store. Never let a rejected write leave the UI claiming success.
10. **Extract pure logic to `utils/` with a test**; keep components about rendering.
11. **Svelte 5 only** — `$state`/`$derived`/`$effect`, no `svelte/store`. `{@const}` must be an
    immediate child of a block, not of a plain element.
12. **The timeline is a plain chronological flex column** — DOM order is visual order. Do not
    reintroduce `flex-col-reverse`; it breaks cross-message text selection.
13. **Plugins extend, never gate.** New optional or compose-side behaviour can be a plugin, but
    never gate the _rendering_ of any inbound event or msgtype behind one — Quark displays
    everything with zero plugins installed. Plugins call the `quark` host API only; only
    `hostApi.ts` and `pluginBoot.ts` reach `client.ts`, and any plugin HTML the host renders goes
    through `sanitizeMatrixHtml`. See "Plugin system".
