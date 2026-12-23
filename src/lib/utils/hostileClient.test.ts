// @vitest-environment jsdom
// Hostile-input suite: every string here could come from a hostile room
// member, homeserver, widget or web page. Each case states the shape an
// attacker would try, and asserts what the client does with it.
import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { join } from "node:path";
import { sanitizeMatrixHtml } from "./sanitizeHtml";
import { escapeHtml, parseMarkdown } from "./markdown";
import { parseMxc, isSameOrigin } from "./mxcUri";
import { isAuthorisedMediaTarget } from "./mediaAuthOrigin";
import { buildWidgetUrl, isUnsafeWidgetUrl, widgetOrigin } from "./widgets";
import { parseWidgetState } from "./widgetStateParse";

const require = createRequire(import.meta.url);
const guards = require(join(__dirname, "../../../electron/serverGuards.cjs"));

const APP = "https://app.example";
const CTX = {
    userId: "@bob:hs.example",
    displayName: "Bob",
    avatarUrl: "mxc://hs.example/abc",
    roomId: "!r:hs.example",
    deviceId: "DEV",
    baseUrl: "https://hs.example",
    theme: "dark" as const,
    language: "en",
    clientId: "com.fatihertem.quark.quark",
};
const resolveMxc = (mxc: string) => {
    const parsed = parseMxc(mxc);
    return parsed
        ? `https://hs.example/_matrix/client/v1/media/download/${parsed.serverName}/${parsed.mediaId}`
        : null;
};

/** Shapes that must never survive as markup in rendered output. Escaped text
 *  is fine: parsed back, it is text, not an element or an attribute. */
const FORBIDDEN_TAGS = new Set([
    "script",
    "iframe",
    "object",
    "embed",
    "svg",
    "math",
    "style",
    "form",
    "base",
    "meta",
    "link",
    "input",
    "video",
    "audio",
    "source",
    "template",
]);
function assertInert(html: string) {
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    for (const el of Array.from(tpl.content.querySelectorAll("*"))) {
        expect(FORBIDDEN_TAGS.has(el.tagName.toLowerCase()), el.outerHTML).toBe(
            false,
        );
        for (const attr of Array.from(el.attributes)) {
            const name = attr.name.toLowerCase();
            expect(name.startsWith("on"), el.outerHTML).toBe(false);
            expect(name, el.outerHTML).not.toBe("style");
            if (name === "href" || name === "src" || name === "srcset")
                expect(
                    attr.value.trim().toLowerCase(),
                    el.outerHTML,
                ).not.toMatch(/^(javascript|vbscript|data:text\/html):/);
        }
    }
}

const CORPUS = [
    `<img src=x onerror=alert(1)>`,
    `<IMG SRC="jav&#x09;ascript:alert(1)">`,
    `<a href="javascript:alert(1)">x</a>`,
    `<a href="JaVaScRiPt:alert(1)">x</a>`,
    `<a href="java\nscript:alert(1)">x</a>`,
    `<a href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==">x</a>`,
    `<svg/onload=alert(1)>`,
    `<svg><script>alert(1)</script></svg>`,
    `<math><mtext><table><mglyph><style><img src=x onerror=alert(1)>`,
    `<noscript><p title="</noscript><img src=x onerror=alert(1)>">`,
    `<form><math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>`,
    `<iframe srcdoc="<script>alert(1)</script>"></iframe>`,
    `<object data="javascript:alert(1)"></object>`,
    `<embed src="data:image/svg+xml,<svg onload=alert(1)>">`,
    `<base href="javascript:alert(1)//">`,
    `<meta http-equiv="refresh" content="0;url=javascript:alert(1)">`,
    `<link rel=stylesheet href="data:text/css,*{background:url(javascript:alert(1))}">`,
    `<style>@import "javascript:alert(1)";</style>`,
    `<div style="background:url(javascript:alert(1))">x</div>`,
    `<span style="width:expression(alert(1))">x</span>`,
    `<template><img src=x onerror=alert(1)></template>`,
    `<table><td><img src=x onerror=alert(1)></td></table>`,
    `<a href="https://ok.example" target="_blank" onclick="alert(1)">x</a>`,
    `<a href="mxc://hs.example/abc" onclick="alert(1)">x</a>`,
    `<img src="mxc://hs.example/abc" onerror="alert(1)">`,
    `<img src="mxc://hs.example/abc" srcset="javascript:alert(1) 1x">`,
    `<!--><img src=x onerror=alert(1)>-->`,
    `<div data-mx-color="red;background:url(javascript:alert(1))">x</div>`,
    `<time datetime="x"><img src=x onerror=alert(1)></time>`,
    `<code class="language-x"><img src=x onerror=alert(1)></code>`,
    `<img data-mx-emoticon src=mxc://hs.example/abc onerror=alert(1)>`,
    `<a href="file:///etc/passwd">x</a>`,
    `<a href="//evil.example/x">x</a>`,
    `<details open ontoggle=alert(1)>x</details>`,
    `<video><source onerror=alert(1)></video>`,
    `<input autofocus onfocus=alert(1)>`,
    `<body onload=alert(1)>`,
    `<html><script>alert(1)</script></html>`,
    `\u0000<img src=x onerror=alert(1)>`,
    `<img src=x:alert(1) onerror=eval(src)>`,
    `<a href="https://ok.example"\u0000 href="javascript:alert(1)">x</a>`,
];

describe("hostile message HTML stays inert", () => {
    it("drops every script sink in the corpus", () => {
        for (const payload of CORPUS) {
            const out = sanitizeMatrixHtml(payload, { resolveMxc });
            assertInert(out);
        }
    });

    it("keeps safe markup and rewrites mxc images through the resolver", () => {
        const out = sanitizeMatrixHtml(
            `<b>hi</b><img src="mxc://hs.example/abc" alt="a"><a href="https://ok.example/x" target="_blank">x</a>`,
            { resolveMxc },
        );
        expect(out).toContain("<b>hi</b>");
        expect(out).toContain(
            "/_matrix/client/v1/media/download/hs.example/abc",
        );
        expect(out).toContain('rel="noopener noreferrer"');
    });

    it("survives 1,500 random tag-soup payloads", () => {
        const tags = [
            "img",
            "a",
            "svg",
            "script",
            "iframe",
            "math",
            "style",
            "div",
            "span",
            "code",
            "time",
            "form",
            "template",
            "noscript",
            "title",
            "table",
        ];
        const attrs = [
            "onerror",
            "onload",
            "href",
            "src",
            "srcset",
            "style",
            "formaction",
            "xlink:href",
            "data",
            "onclick",
            "action",
        ];
        const values = [
            "x",
            "javascript:alert(1)",
            "data:text/html,<script>alert(1)</script>",
            "mxc://hs.example/abc",
            "https://ok.example/",
            "&#106;avascript:alert(1)",
            "\u0000javascript:alert(1)",
            "//evil.example",
            "'",
            '"',
            "`",
            "</title><img src=x onerror=alert(1)>",
        ];
        let seed = 0x51ed270b;
        const rnd = (n: number) => {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return seed % n;
        };
        for (let i = 0; i < 1500; i++) {
            const tag = tags[rnd(tags.length)];
            const attr = attrs[rnd(attrs.length)];
            const value = values[rnd(values.length)];
            const payload = `<${tag} ${attr}="${value}" ${attrs[rnd(attrs.length)]}=${values[rnd(values.length)]}>t</${tag}>`;
            assertInert(sanitizeMatrixHtml(payload, { resolveMxc }));
        }
    });

    it("renders hostile plain text and markdown as text, not markup", () => {
        const hostile = `<img src=x onerror=alert(1)> **bold** ||spoiler|| [x](javascript:alert(1)) <https://evil.example/"onmouseover="alert(1)>`;
        const { formattedBody } = parseMarkdown(hostile);
        assertInert(sanitizeMatrixHtml(formattedBody, { resolveMxc }));
        expect(escapeHtml(`<">&`)).toBe("&lt;&quot;&gt;&amp;");
    });

    it("bounds pathological input instead of hanging", () => {
        const start = Date.now();
        sanitizeMatrixHtml("<span>x</span>".repeat(5000), { resolveMxc });
        sanitizeMatrixHtml("<div>y</div>".repeat(3000), { resolveMxc });
        sanitizeMatrixHtml(
            '<time datetime="2026-01-01T00:00:00Z">t</time>'.repeat(2000),
            {
                resolveMxc,
            },
        );
        expect(Date.now() - start).toBeLessThan(5000);
    });
});

describe("hostile widget URLs", () => {
    const refused = [
        "javascript:alert(1)",
        "data:text/html,<script>alert(1)</script>",
        "file:///etc/passwd",
        "blob:https://app.example/uuid",
        "http://127.0.0.1/",
        "http://127.0.0.1:8080/w",
        "http://localhost./",
        "http://127.0.0.1./",
        "http://192.168.1.1./",
        "http://router.local./",
        "http://foo.localhost/",
        "http://0.0.0.0/",
        "http://10.1.2.3/",
        "http://172.20.0.1/",
        "http://192.168.1.1/",
        "http://169.254.169.254/latest/meta-data/",
        "http://100.100.100.100/",
        "http://[::1]/",
        "http://[fe80::1]/",
        "http://[fd00::1]/",
        "http://router.local/",
        "http://box.internal/",
        "https://app.example/",
        "https://APP.EXAMPLE/",
        "https://app.example:443/",
        "not a url",
        "",
    ];
    const allowed = [
        "https://widget.example/w",
        "http://widget.example/w",
        "https://app.example.evil.com/",
        "https://app.example@evil.com/",
        "https://evil.com\\@app.example/",
        "https://evil.com#@app.example/",
    ];

    it("refuses local, non-web and same-origin targets", () => {
        for (const url of refused)
            expect(
                isUnsafeWidgetUrl(url, APP),
                `${url} should be refused`,
            ).toBe(true);
    });

    it("allows other public origins, including lookalikes", () => {
        for (const url of allowed)
            expect(
                isUnsafeWidgetUrl(url, APP),
                `${url} should be allowed`,
            ).toBe(false);
        expect(widgetOrigin("https://widget.example:8443/w")).toBe(
            "https://widget.example:8443",
        );
    });

    it("buildWidgetUrl returns null for anything that is not http(s)", () => {
        const w = { id: "w", url: "javascript:alert(1)", data: {} };
        expect(buildWidgetUrl(w, CTX, APP)).toBeNull();
        for (const url of [
            "data:text/html,x",
            "file:///etc/passwd",
            "mailto:a@b.example",
            "not a url",
        ]) {
            expect(
                buildWidgetUrl({ id: "w", url, data: {} }, CTX, APP),
            ).toBeNull();
        }
    });

    it("encodes template values so they cannot rewrite the URL", () => {
        const built = buildWidgetUrl(
            {
                id: "w",
                url: "https://widget.example/w?u=$matrix_user_id",
                data: {},
            },
            { ...CTX, userId: "https://evil.example/" },
            APP,
        );
        expect(built).not.toBeNull();
        const parsed = new URL(built!);
        expect(parsed.origin).toBe("https://widget.example");
        expect(parsed.searchParams.get("u")).toBe("https://evil.example/");
        expect(parsed.searchParams.get("widgetId")).toBe("w");
    });

    it("parses hostile widget state as unusable", () => {
        expect(
            parseWidgetState(
                "m.widget",
                "id",
                { type: "m.custom", url: "javascript:alert(1)" },
                "@evil:hs",
            ),
        ).toBeNull();
        expect(
            parseWidgetState(
                "m.widget",
                "",
                { type: "x", url: "https://a/" },
                "@e:h",
            ),
        ).toBeNull();
        expect(parseWidgetState("m.widget", "id", "x", "@e:h")).toBeNull();
        expect(parseWidgetState("m.widget", "id", [], "@e:h")).toBeNull();
        expect(parseWidgetState("m.widget", "id", {}, "@e:h")).toBeNull();
        // A forged creator id is kept as data, never trusted as approval.
        const parsed = parseWidgetState(
            "m.widget",
            " id ",
            {
                type: "m.custom",
                url: "https://w.example/",
                creatorUserId: "@victim:hs",
            },
            "@evil:hs",
        );
        expect(parsed?.senderId).toBe("@evil:hs");
        expect(parsed?.id).toBe("id");
    });
});

describe("hostile mxc URIs and token gates", () => {
    it("refuses traversal, credentials and extra segments", () => {
        for (const bad of [
            "mxc://hs.example/../../etc/passwd",
            "mxc://hs.example/a/b",
            "mxc:///abc",
            "mxc://./abc",
            "mxc://../abc",
            "mxc://hs.example/",
            "mxc://user:pass@hs.example/abc",
            "mxc://hs.example/abc?x=1",
            "mxc://hs.example/abc#f",
            "mxc://hs.example/a b",
            "mxc://hs.example/a\u0000b",
            "MXC://hs.example/abc",
            " mxc://hs.example/abc",
        ])
            expect(parseMxc(bad), `${bad} should be refused`).toBeNull();
        expect(parseMxc("mxc://hs.example/abc")).toEqual({
            serverName: "hs.example",
            mediaId: "abc",
        });
        expect(parseMxc("mxc://HS.example:8448/a_B-9")).toEqual({
            serverName: "HS.example:8448",
            mediaId: "a_B-9",
        });
    });

    it("compares origins, never prefixes", () => {
        expect(
            isSameOrigin("https://hs.example@evil.com/x", "https://hs.example"),
        ).toBe(false);
        expect(
            isSameOrigin("https://hs.example.evil.com/x", "https://hs.example"),
        ).toBe(false);
        expect(isSameOrigin("http://hs.example/x", "https://hs.example")).toBe(
            false,
        );
        expect(
            isSameOrigin("https://hs.example:8443/x", "https://hs.example"),
        ).toBe(false);
        expect(isSameOrigin("https://hs.example/x", "https://hs.example")).toBe(
            true,
        );
    });

    it("never lets the access token travel to another origin or path", () => {
        const hs = "https://hs.example";
        for (const bad of [
            "http://hs.example/_matrix/client/v1/media/download/x",
            "https://hs.example:8443/_matrix/client/v1/media/download/x",
            "https://hs.example.evil.com/_matrix/client/v1/media/download/x",
            "https://hs.example@evil.com/_matrix/client/v1/media/download/x",
            "https://evil.example/?https://hs.example/_matrix/client/v1/media/",
            "https://hs.example/_matrix/client/v3/rooms",
        ])
            expect(isAuthorisedMediaTarget(bad, hs), bad).toBe(false);
        expect(
            isAuthorisedMediaTarget(
                "https://hs.example/_matrix/client/v1/media/download/hs/a",
                hs,
            ),
        ).toBe(true);
    });
});

describe("desktop guards with hostile input", () => {
    it("opens no local, metadata or non-web link", () => {
        for (const bad of [
            "javascript:alert(1)",
            "data:text/html,x",
            "file:///etc/passwd",
            "http://127.0.0.1/",
            "http://127.1/",
            "http://2130706433/",
            "http://0x7f000001/",
            "http://017700000001/",
            "http://0/",
            "http://[::1]/",
            "http://[::ffff:127.0.0.1]/",
            "http://[64:ff9b::7f00:1]/",
            "http://169.254.169.254/latest/meta-data/",
            "http://10.0.0.1/",
            "http://192.168.1.1/",
            "http://localhost./",
            "http://evil.example@127.0.0.1/",
            "",
        ])
            expect(guards.isSafeExternalUrl(bad), bad).toBe(false);
        expect(guards.isSafeExternalUrl("https://ok.example/x")).toBe(true);
    });

    it("refuses cloud metadata on the sign-in bridge, allows a LAN IdP", () => {
        for (const bad of [
            "http://169.254.169.254/latest/meta-data/",
            "http://[::ffff:169.254.169.254]/",
            "http://metadata.google.internal/",
            "http://user:pass@hs.example/",
            "javascript:alert(1)",
            "",
        ])
            expect(guards.isSignInUrl(bad), bad).toBe(false);
        expect(guards.isSignInUrl("http://127.0.0.1:8080/auth")).toBe(true);
    });

    it("confines static file requests to the build directory", () => {
        const root = "/srv/app/build";
        for (const bad of [
            "/../../etc/passwd",
            "/%2e%2e/%2e%2e/etc/passwd",
            "/..%2f..%2fetc/passwd",
            "/%252e%252e/x",
            "/..\\windows\\win.ini",
            "/C:/Windows/win.ini",
            "/%00",
            "/%c0%ae%c0%ae/x",
        ]) {
            const out = guards.resolveStaticPath(root, bad);
            if (out !== null) expect(out.startsWith(root + "/")).toBe(true);
        }
        expect(guards.resolveStaticPath(root, "/index.html")).toBe(
            `${root}/index.html`,
        );
    });

    it("answers only the main window's top frame", () => {
        const mainFrame = {};
        const webContents = { mainFrame };
        const win = { isDestroyed: () => false, webContents };
        expect(
            guards.isMainSender(
                { sender: webContents, senderFrame: mainFrame },
                win,
            ),
        ).toBe(true);
        // A widget or other iframe inside the same renderer.
        expect(
            guards.isMainSender({ sender: webContents, senderFrame: {} }, win),
        ).toBe(false);
        // Another window's preload.
        expect(
            guards.isMainSender({ sender: {}, senderFrame: mainFrame }, win),
        ).toBe(false);
        // No frame info at all, or a gone window.
        expect(guards.isMainSender({ sender: webContents }, win)).toBe(false);
        expect(guards.isMainSender(null, win)).toBe(false);
        expect(
            guards.isMainSender(
                { sender: webContents, senderFrame: mainFrame },
                { isDestroyed: () => true, webContents },
            ),
        ).toBe(false);
    });
});
