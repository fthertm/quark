# AGENTS.md

Notes for anyone working on Quark. Keep it simple: this is a private client for
a small friend group, not a public upstream.

**Quark** is a Discord-like Matrix client: SvelteKit (static, no SSR) + Svelte 5
runes + TypeScript + Tailwind, using matrix-js-sdk and livekit-client. It ships
as a web/PWA app, a Windows desktop app (Electron) and an Android app
(Capacitor). The UI is English and Turkish only. If a question is not answered
here, read the relevant module.

## Commands

```bash
npm run dev            # local dev server on :5173
npm run dev:https      # :5443, needed for service worker / web push work
npm run check          # svelte-kit sync + svelte-check
npm run test           # vitest once (jsdom)
npm run test:electron  # electron main-process tests
npm run lint           # prettier --check .
npm run format         # prettier --write .
npm run build          # static output in build/
npm run i18n:missing   # strings Turkish still lacks
npm run electron:build # Windows desktop package
npx cap sync android   # then build in Android Studio
```

Single test files: `npx vitest run src/lib/utils/foo.test.ts`; one test:
`npx vitest run -t "test name"`.

CI (`.github/workflows/release.yml`) runs `check`, `test` and `lint` in a `verify` job that gates
the Android and desktop builds. Run `npm run lint` (or `format`) before committing.

The build runs two checks: `scripts/check-no-emdash.mjs` rejects a literal em
dash (U+2014) in user-facing `src/` strings, and
`scripts/check-active-session-sync.mjs` checks the `MAX_FUTURE_SKEW_MS` /
`MAX_GRACE_MS` constants match across `src/lib/utils/activeSession.ts`,
`static/sw.js` and the Android service (`MatrixMessagingService.java`). Change all three together.

The production CSP is in `svelte.config.js` and only applies to the build; the
dev server does not prove CSP behaviour. Test against the built output.

## How the app is put together

- **One route.** `src/routes/+page.svelte` switches Splash / LoginView / AppShell
  and handles session restore. `AppShell` (`components/layout/AppShell.svelte`)
  registers SDK subscribers and owns global keyboard and back-button handling
  (`onWindowKeydown`). Put shortcuts there, not in individual components.
- **SDK boundary.** `src/lib/matrix/client.ts` wraps matrix-js-sdk and
  re-exports the LiveKit engine. Everywhere else, import SDK types only.
  Sanctioned exceptions: `runtime.ts`, `crypto.ts`, `media.ts`,
  `livekitCall.ts`, `slidingSync.ts`, `roomHealing.ts`, `pluginHost.ts`,
  `pushRules.ts`/`notifications.ts` and `privateAccountData.svelte.ts`. Add new
  SDK features as thin wrappers in `client.ts` first.
- **Data flow and ticks.** SDK events go through `client.ts` `on*` helpers
  (they return an unsubscribe; always call it) into `$state` stores in
  `src/lib/stores/*.svelte.ts`, then into components. Do not use
  `svelte/store`. SDK objects mutate in place, so stores expose counters
  (`roomsTick`, `timelineTick`, ...); handlers bump them and components read
  them in `$derived`. A missing tick read means stale UI.
- **Async ownership.** After any await in multi-await code, re-check the client
  with `captureClient()` / `ownedClient(owner)` / `ownedClientOrThrow(owner)`
  from `runtime.ts`.
- **UI slots.** Modals, sidebars and sub-pages go through `interfaceState`
  (`interface.svelte.ts`): `openModal`/`openSidebar` return a token, and
  `clear*IfOwner(token)` releases it. Do not add ad-hoc `showX` booleans.
  Escape/back walks sub-page -> modal -> sidebar. Clippable overlays use
  `<Portal>`.
- **Sessions.** Accounts live in `accounts.svelte.ts`; per-account browser
  storage goes through `utils/scopedStorage.ts`. Never persist session data by
  hand.
- **Sliding sync.** The target homeserver is tuwunel, which matches
  `required_state` types literally (no `*`), so list every needed type in
  `SLIDING_ROOM_STATE` / `SLIDING_LIST_STATE`.
- **E2EE.** The SDK only configures room encryption from the sync loop. After
  injecting state out of band, call `ensureRoomCryptoConfigured(room)`; gate on
  the encryptor map, not `isEncryptionEnabledInRoom()`.
- **Plugins.** `src/lib/plugins/` extends the app but never gates rendering of
  inbound events. Only built-in plugins ship (local/folder-loaded support
  removed); they use the `quark` host API; only `hostApi.ts` and
  `pluginBoot.ts` touch `client.ts`.
- **Runtime config.** The web/PWA build fetches `/config.json` at startup (see
  `OPS.md`). Electron and Android never read it. One static build, SPA fallback
  `index.html`.

## Things that bite

- Never call an SDK send/receipt function unguarded inside a tracked `$effect`
  (causes `effect_update_depth_exceeded`). Wrap in `untrack()` and make it
  idempotent.
- Pass untrusted HTML through `sanitizeMatrixHtml()` before `{@html}`. Never
  `{@html}` a raw reaction key or interpolate remote content into a style
  string.
- Report failures with the toast store (`toasts.svelte.ts`), and roll back any
  optimistic update.
- The timeline is a plain chronological flex column. Do not use
  `flex-col-reverse`.
- `{@const}` must be an immediate child of a block, not a plain element.
- Old WebViews are still targets (`src/lib/polyfills.ts`): avoid regex
  lookbehind and anything needing `unsafe-eval`.
- Comment only what code cannot show: spec rules, security boundaries, platform
  quirks, fixed bugs. Keep exported helper docs short.

## Testing and translations

Vitest + jsdom with the Svelte plugin, so `.svelte.ts` rune stores are testable.
Colocate tests as `<name>.test.ts`. There are no component tests: extract logic
from components and `client.ts` into pure `src/lib/utils/` modules, test those,
and check the UI wiring in the browser.

UI strings live in `src/lib/i18n/en.ts` and are used with
`t("area.key", params)`; do not hardcode text. Turkish is the only other
language (`src/lib/i18n/locales/tr.ts`), and it falls back to English for
missing strings. Add new strings to English and Turkish in the same change;
`npm run i18n:missing` shows any Turkish gaps. Older locales were removed on
purpose; do not bring them back in an upstream sync.

## Fork notes

Quark forks [az4521/zam](https://github.com/az4521/zam). Upstream is the feature
source; this fork adds branding and security fixes. Version 0.2.0 is based on
upstream v1.69.11, so check upstream tags rather than the fork version.

Sync by hand: `git fetch zam`, merge `zam/master`, take branded upstream on
conflicts, then re-apply the fork changes below and run `npm run check`,
`npm run test` and `npm run lint`.

Keep our branding when touching these strings:

| Upstream                                            | Quark                                            |
| --------------------------------------------------- | ------------------------------------------------ |
| Zam / zam / ZAM_                                    | Quark / quark / QUARK_                           |
| `moe.crafty.matrix`, `moe.crafty.`                  | `com.fatihertem.quark`, `com.fatihertem.quark.`  |
| `moe/crafty/matrix` (paths, packages)               | `com/fatihertem/quark`                           |
| `crafty.moe`, `matrix.crafty.moe`, `zam.crafty.moe` | `fatihertem.com`, `quark.fatihertem.com`         |
| `az4521/Zam`, `az4521`, `AZ4521`, `Az4521`          | `fthertm/quark`, `fthertm`, `FTHERTM`, `Fthertm` |

Do not brand-substitute `package-lock.json` (it breaks sha512 checks),
`LICENSE`, `NOTICE`, or the ruffle/soundfont assets. Keep the logo mark; only
name and colours change.

Fork changes upstream does not have:

- `electron/serverGuards.cjs` `isMainSender`: IPC that opens links, writes
  downloads, calls the updater or restarts checks must come from the main
  window's top frame.
- `src/lib/push.ts` / `webPush.ts`: no default push gateway or VAPID key. Push
  stays off unless `VITE_PUSH_GATEWAY_URL` / `config.json` sets it.
- `src/lib/utils/twemoji.ts`: `renderEmoji` escapes anything that is not pure
  emoji.
- Windows, Android and web/PWA only. iOS, apns-pwa, AltStore, Flatpak, F-Droid,
  Docker, macOS and Linux builds were removed; do not re-add them. Identity
  server support and email/3PID invites were also removed, and only English and
  Turkish UI languages ship. Flash support (ruffle, soundfonts, sandbox) stays.

## Commits and releases

Use Conventional Commit subjects (`feat(scope): ...`, `fix: ...`). Do not commit
or push to `main`; work on `dev` or a `feat/...` / `fix/...` branch. Commits use
the `fthertm` identity (set per command, nothing stored in the repo):

```bash
git -c user.name="fthertm" -c user.email="326047246+fthertm@users.noreply.github.com" commit ...
```

No AI/tool trailers, and keep personal names, emails and home paths out of
commit messages. `CHANGELOG.md` is history; update it when cutting a release if
you want, but `git log` is the source of truth.
