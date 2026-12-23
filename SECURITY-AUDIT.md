# Security audit: Quark 0.2.0

Tree: branch `main`, version 0.2.0, built on upstream Zam v1.69.11. Date: 2026-12-23.

This is a code-level review with an executed hostile test suite. It is not a full line-by-line
review, and no packaged app was run (see "Not covered").

## What ran

| Check                             | Command                                                                                                  | Result                                                    |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Hostile client suite              | `npx vitest run src/lib/utils/hostileClient.test.ts`                                                     | 17 tests pass                                             |
| Renderer and gate files together  | `npx vitest run src/lib/utils/{hostileClient,sanitizeHtml,widgets,electronServerGuards,twemoji}.test.ts` | 184 tests pass                                            |
| Desktop guards (node test runner) | `npm run test:electron`                                                                                  | 0 fail                                                    |
| Dependency advisories             | `npm audit --package-lock-only`                                                                          | 25 open, all in build tooling except none now (see below) |

The hostile suite sends real hostile input through the real modules: a hostile room member, room
event, widget state, homeserver, or link. It covers:

- **Message HTML** (`sanitizeMatrixHtml`): 41 hand-written payloads (img onerror, svg/script,
  math/mtext mutation XSS, noscript/title break, javascript:/data:/vbscript: links, style/@import,
  iframe, object, embed, base, meta refresh, template, table foster parenting, comment and quote
  breaks, NUL bytes, broken mxc URIs) plus 1,500 random tag/attribute/value payloads. Each result is
  parsed back into the DOM and every element and attribute is checked: no script/iframe/svg/math/
  style/form element, no `on*` handler, no `style` attribute, no `javascript:`/`vbscript:`/
  `data:text/html` URL. 0 escapes.
- **Markdown and plain text**: hostile body with HTML, spoiler, autolink and a quote-break in a URL
  is parsed, then sanitized; output is inert.
- **Cost bounds**: 5,000 spans, 3,000 divs and 2,000 inline timestamps sanitize in well under the
  5 s test limit.
- **Widget URLs**: 24 refused shapes (javascript:, data:, file:, blob:, loopback, private,
  link-local, `.local`/`.internal`, trailing-dot forms, same origin, uppercase origin, port 443,
  unparsable) and 6 allowed lookalikes (`app.example@evil.com`, `evil.com\@app.example`,
  `app.example.evil.com`, ...). Template values are encoded, so `$matrix_user_id` cannot rewrite
  the host.
- **Widget state**: `javascript:`, empty state key, non-object content, empty content, and a forged
  `creatorUserId` are parsed as unusable or kept only as untrusted data.
- **mxc URIs**: traversal, extra segments, credentials, query, fragment, spaces, NUL, uppercase
  scheme and leading space are refused; the accepted grammar is host plus one opaque id.
- **Origin and token gates**: `isSameOrigin` refuses userinfo, host suffix, plain http and a
  different port. `isAuthorisedMediaTarget` refuses plain http, another port, a lookalike host, a
  userinfo URL, a query that embeds the homeserver URL, and a non-media path.
- **Desktop guards** (`electron/serverGuards.cjs`): link opening refuses non-web schemes, loopback
  (decimal, hex, octal, IPv4-mapped, NAT64), metadata, private ranges and `user@127.0.0.1`. The
  sign-in bridge refuses cloud metadata and credentialed URLs but still allows a LAN identity
  provider. Static path resolution keeps traversal shapes inside the build directory.
  `isMainSender` accepts only the main window's top frame: another iframe in the same renderer,
  another window, a missing frame, a null event and a destroyed window are all refused.

## Fixed in this round

| #   | Finding                                                                                                                                                                                             | Fix                                                                                                                      |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1   | `ws@8.22.1` is a production dependency of the desktop main process and is inside the advisory range (memory exhaustion from unbounded pong replies). A local process can exhaust the app.           | Bumped to `ws@^8.23.4`.                                                                                                  |
| 2   | `dompurify@3.4.17` was below the fixed release. The sanitizer is the XSS backstop.                                                                                                                  | Bumped to `dompurify@^3.5.2`; the hostile suite passes on it.                                                            |
| 3   | `buildWidgetUrl` returned `javascript:`/`data:` URLs unchanged (only the callers checked them).                                                                                                     | It now returns `null` unless the result is http(s).                                                                      |
| 4   | A trailing dot bypassed the widget host check: `http://localhost./`, `http://127.0.0.1./`, `http://192.168.1.1./` and `http://router.local./` were treated as public hosts. Found by the new suite. | `isLocalHost` strips a trailing dot before it checks the host.                                                           |
| 5   | Most Electron IPC handlers did not check `event.sender` (previous report 5.4).                                                                                                                      | `isMainSender` guards the handlers that open links, save downloads, call the vault, run the updater and restart the app. |

## Open items

Ordered by what I would do first. None of these was exploited in this review; they are residual
risk and hardening work.

1. **Plugin scope (F4, medium).** A plugin is full-trust renderer code and the preload also gives
   it sockets, iframe script injection, Downloads writes, OBS hook, autostart and process restarts.
   Installing a malicious plugin is a desktop compromise. Fix: show the real scope in the install
   prompt, or gate those powers behind a manifest capability checked in the main process.
2. **App lock and encryption at rest (5.5, medium).** Access and refresh tokens sit in
   `localStorage` and in native storage in clear text. Any XSS or plugin is a full account takeover.
   Fix: encrypt the account registry and the crypto store key behind a password, desktop and
   Android first; the web build can only lock.
3. **Link preview DNS gap (F5, medium).** The preview fetch resolves the host, checks the address,
   then fetches by name, so DNS can change in between and aim the main-process request at loopback
   or the LAN. Fix: connect to the vetted address (custom lookup, or re-resolve and compare right
   before connect), and follow same-origin redirects only.
4. **No CSP header (F7, low).** The policy ships only as a `<meta>` tag. The policy also allows
   `connect-src *` and `frame-src *`. Fix: send the policy as a header from the desktop server and
   from the documented web setup, and narrow `frame-src` to `http:`/`https:`.
5. **Offline mode, invite filter, link dialog, per-account proxy (5.6, 5.7, 5.8, 5.10).** Product
   work from the previous report; unchanged.
6. **Download marking (5.9).** Implemented in `markSavedFile` (`electron/main.cjs`); not re-tested
   on Windows or macOS here.
7. **Wider hardening, accepted or documented:**
    - `isSignInUrl` still allows any public or LAN http(s) host, by design, for self-hosted identity
      providers. A plugin can therefore open any web page in the user's browser in one call.
    - Names that resolve to loopback (`127.0.0.1.nip.io`, `localtest.me`) pass the link guard,
      because no resolution happens before the OS browser opens the link.
    - `escapeHtml` does not escape `'`; every attribute built with it uses double quotes, so this is
      safe today but fragile.
    - Room switching on a large account stays slow (report 7.1).

## Not covered

- No packaged Electron, Android or iOS build was run here. The desktop guards were exercised as
  pure functions with the real module, not in a running app.
- No signed-in session against a real homeserver, so sync, decryption, push delivery and call
  security were not exercised end to end.
- The rust-crypto SDK, the WASM codecs, the Sygnal relay and the Java services were not reviewed.
- Plugin and GitHub-hosted plugin code was not audited.
- `npm audit` still reports 25 advisories, all in the build and packaging chain (vite dev server,
  electron-builder chain, `@sveltejs/kit`, `parse5`, `minimatch`, `tar`). None of them ships in the
  built app; the vite one affects only a developer running `npm run dev --host` on an untrusted
  network.
