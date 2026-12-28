// @vitest-environment node
import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import { generateKeyPairSync } from "node:crypto";
import {
    authorizeGatewayRequest,
    base64UrlDecode,
    base64UrlEncode,
    buildFcmMessageData,
    buildWebPushPayload,
    clearPushGatewayCaches,
    createServiceAccountJwt,
    createVapidAuthorization,
    encryptWebPushPayload,
    handlePushGateway,
    isAllowedWebPushEndpoint,
    loadVapidConfig,
    parseFcmServiceAccount,
    parseNotificationPayload,
    serializeWebPushPayload,
    truncateUtf8,
    type PushGatewayEnv,
} from "./pushGateway";

function buf(bytes: Uint8Array): ArrayBuffer {
    return bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
}

function ecKeyPair() {
    const { privateKey } = generateKeyPairSync("ec", {
        namedCurve: "prime256v1",
    });
    const jwk = privateKey.export({ format: "jwk" });
    return {
        rawPrivate: base64UrlEncode(base64UrlDecode(jwk.d!)),
        x: jwk.x!,
        y: jwk.y!,
        pem: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
    };
}

function rsaKeyPair() {
    return generateKeyPairSync("rsa", {
        modulusLength: 2048,
        publicKeyEncoding: { type: "spki", format: "pem" },
        privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });
}

const PAYLOAD = {
    notification: {
        event_id: "$ev:example.org",
        room_id: "!room:example.org",
        type: "m.room.message",
        sender: "@alice:example.org",
        sender_display_name: "Alice",
        room_name: "Room",
        room_alias: "#room:example.org",
        prio: "high",
        counts: { unread: 3, missed_calls: 1 },
        content: {
            body: "hello",
            formatted_body: "<b>hello</b>",
            ciphertext: "x".repeat(3000),
            "m.mentions": { user_ids: ["@me:example.org"] },
        },
        devices: [
            {
                app_id: "com.fatihertem.quark",
                pushkey: "fcm-token",
                data: { default_payload: { quark_tag: "tag-fcm" } },
            },
        ],
    },
};

describe("authorizeGatewayRequest", () => {
    const url = new URL("https://quark.example.org/_matrix/push/v1/notify");

    it("fails closed when neither an allowlist nor a token is configured", () => {
        expect(authorizeGatewayRequest(url, "203.0.113.5", {})).toBe(
            "misconfigured",
        );
        expect(
            authorizeGatewayRequest(url, "203.0.113.5", {
                PUSH_ALLOWED_IPS: " , ",
                PUSH_TOKEN: "  ",
            }),
        ).toBe("misconfigured");
    });

    it("allows only listed source IPs", () => {
        const env = { PUSH_ALLOWED_IPS: "203.0.113.5, 203.0.113.6" };
        expect(authorizeGatewayRequest(url, "203.0.113.5", env)).toBe("ok");
        expect(authorizeGatewayRequest(url, "198.51.100.9", env)).toBe(
            "forbidden",
        );
        expect(authorizeGatewayRequest(url, null, env)).toBe("forbidden");
    });

    it("requires a matching query token", () => {
        const env = { PUSH_TOKEN: "correct-horse" };
        const good = new URL(url);
        good.searchParams.set("token", "correct-horse");
        const bad = new URL(url);
        bad.searchParams.set("token", "wrong");
        expect(authorizeGatewayRequest(good, null, env)).toBe("ok");
        expect(authorizeGatewayRequest(bad, null, env)).toBe("forbidden");
        expect(authorizeGatewayRequest(url, null, env)).toBe("forbidden");
    });

    it("requires both restrictions when both are configured", () => {
        const env = {
            PUSH_ALLOWED_IPS: "203.0.113.5",
            PUSH_TOKEN: "tok",
        };
        const good = new URL(url);
        good.searchParams.set("token", "tok");
        expect(authorizeGatewayRequest(good, "203.0.113.5", env)).toBe("ok");
        expect(authorizeGatewayRequest(good, "198.51.100.9", env)).toBe(
            "forbidden",
        );
        expect(authorizeGatewayRequest(url, "203.0.113.5", env)).toBe(
            "forbidden",
        );
    });
});

describe("isAllowedWebPushEndpoint", () => {
    it("accepts the standard browser push services over https", () => {
        expect(
            isAllowedWebPushEndpoint("https://fcm.googleapis.com/fcm/send/abc"),
        ).toBe(true);
        expect(
            isAllowedWebPushEndpoint(
                "https://updates.push.services.mozilla.com/wpush/v2/abc",
            ),
        ).toBe(true);
        expect(
            isAllowedWebPushEndpoint("https://web.push.apple.com/QGVsbG8"),
        ).toBe(true);
        expect(
            isAllowedWebPushEndpoint(
                "https://wns2-bl2p.wns.notify.windows.com/w/?token=abc",
            ),
        ).toBe(true);
    });

    it("rejects other hosts, http, credentials and non-default ports", () => {
        expect(
            isAllowedWebPushEndpoint("http://fcm.googleapis.com/fcm/send/x"),
        ).toBe(false);
        expect(
            isAllowedWebPushEndpoint(
                "https://fcm.googleapis.com.evil.example/fcm/send/x",
            ),
        ).toBe(false);
        expect(
            isAllowedWebPushEndpoint(
                "https://evilfcm.googleapis.com/fcm/send/x",
            ),
        ).toBe(false);
        expect(
            isAllowedWebPushEndpoint(
                "https://user:pass@fcm.googleapis.com/fcm/send/x",
            ),
        ).toBe(false);
        expect(
            isAllowedWebPushEndpoint(
                "https://fcm.googleapis.com:8443/fcm/send/x",
            ),
        ).toBe(false);
        expect(isAllowedWebPushEndpoint("not a url")).toBe(false);
    });

    it("supports extra exact and wildcard hosts from the environment", () => {
        expect(isAllowedWebPushEndpoint("https://push.example.org/x")).toBe(
            false,
        );
        expect(
            isAllowedWebPushEndpoint(
                "https://push.example.org/x",
                "push.example.org,*.push2.example.org",
            ),
        ).toBe(true);
        expect(
            isAllowedWebPushEndpoint(
                "https://a.push2.example.org/x",
                "push.example.org,*.push2.example.org",
            ),
        ).toBe(true);
        expect(
            isAllowedWebPushEndpoint(
                "https://push2.example.org/x",
                "*.push2.example.org",
            ),
        ).toBe(false);
    });
});

describe("buildFcmMessageData", () => {
    const parsed = parseNotificationPayload(PAYLOAD)!;
    const fcmDevice = parsed.devices[0];

    it("mirrors Sygnal's FCM v1 data map", () => {
        const built = buildFcmMessageData(parsed, fcmDevice);
        expect(built.kind).toBe("send");
        if (built.kind !== "send") return;
        expect(built.priority).toBe("high");
        expect(built.data).toMatchObject({
            quark_tag: "tag-fcm",
            event_id: "$ev:example.org",
            room_id: "!room:example.org",
            type: "m.room.message",
            sender: "@alice:example.org",
            sender_display_name: "Alice",
            room_name: "Room",
            room_alias: "#room:example.org",
            content_body: "hello",
            content_formatted_body: "<b>hello</b>",
            unread: "3",
            missed_calls: "1",
            prio: "high",
        });
        expect(built.data.content_ciphertext).toHaveLength(1024);
    });

    it("uses normal Android priority for low-priority pushes", () => {
        const low = parseNotificationPayload({
            notification: {
                ...PAYLOAD.notification,
                prio: "low",
            },
        })!;
        const built = buildFcmMessageData(low, low.devices[0]);
        expect(built.kind === "send" && built.priority).toBe("normal");
        expect(built.kind === "send" && built.data.prio).toBe("normal");
    });

    it("rejects a malformed default_payload and discards empty data", () => {
        const bad = parseNotificationPayload({
            notification: {
                ...PAYLOAD.notification,
                devices: [
                    {
                        app_id: "com.fatihertem.quark",
                        pushkey: "tok",
                        data: { default_payload: "nope" },
                    },
                ],
            },
        })!;
        expect(buildFcmMessageData(bad, bad.devices[0]).kind).toBe("reject");

        const empty = parseNotificationPayload({
            notification: {
                devices: [
                    {
                        app_id: "com.fatihertem.quark",
                        pushkey: "tok",
                    },
                ],
            },
        })!;
        expect(buildFcmMessageData(empty, empty.devices[0]).kind).toBe(
            "ignore",
        );
    });

    it("keeps badge-only pushes with unread counts", () => {
        const badge = parseNotificationPayload({
            notification: {
                counts: { unread: 0 },
                devices: [
                    {
                        app_id: "com.fatihertem.quark",
                        pushkey: "tok",
                    },
                ],
            },
        })!;
        const built = buildFcmMessageData(badge, badge.devices[0]);
        expect(built.kind === "send" && built.data.unread).toBe("0");
    });
});

describe("buildWebPushPayload", () => {
    it("builds the browser payload with default_payload and counts", () => {
        const parsed = parseNotificationPayload({
            notification: {
                ...PAYLOAD.notification,
                devices: [
                    {
                        app_id: "com.fatihertem.quark.webpush",
                        pushkey: "p256dh",
                        data: {
                            endpoint: "https://fcm.googleapis.com/fcm/send/a",
                            auth: "auth",
                            default_payload: { quark_tag: "tag-web" },
                        },
                    },
                ],
            },
        })!;
        const payload = buildWebPushPayload(parsed, parsed.devices[0]);
        expect(payload).toMatchObject({
            quark_tag: "tag-web",
            room_id: "!room:example.org",
            event_id: "$ev:example.org",
            unread: 3,
            missed_calls: 1,
            sender: "@alice:example.org",
        });
        const content = payload.content as Record<string, unknown>;
        expect(content.body).toBe("hello");
        expect(content.formatted_body).toBeUndefined();
        expect(content.ciphertext).toBeUndefined();
    });

    it("truncates a long body and keeps user_is_target", () => {
        const parsed = parseNotificationPayload({
            notification: {
                room_id: "!r:example.org",
                user_is_target: true,
                content: { body: "a".repeat(1500) },
                devices: [{ app_id: "x", pushkey: "p", data: {} }],
            },
        })!;
        const payload = buildWebPushPayload(parsed, parsed.devices[0]);
        expect(payload.user_is_target).toBe(true);
        expect((payload.content as { body: string }).body).toHaveLength(1000);
        expect((payload.content as { body: string }).body.endsWith("…")).toBe(
            true,
        );
    });

    it("drops content when the serialized payload is too large", () => {
        const parsed = parseNotificationPayload({
            notification: {
                room_id: "!r:example.org",
                event_id: "$ev",
                sender: "@a:b",
                content: {
                    body: "b".repeat(1000),
                    extra: "c".repeat(3000),
                },
                devices: [{ app_id: "x", pushkey: "p", data: {} }],
            },
        })!;
        const payload = buildWebPushPayload(parsed, parsed.devices[0]);
        const bytes = serializeWebPushPayload(payload);
        expect(bytes).not.toBeNull();
        const decoded = JSON.parse(new TextDecoder().decode(bytes!)) as Record<
            string,
            unknown
        >;
        expect(decoded.content).toBeUndefined();
        expect(decoded.room_id).toBe("!r:example.org");
        expect(bytes!.byteLength).toBeLessThanOrEqual(3800);
    });

    it("drops metadata fields before essential routing fields", () => {
        const parsed = parseNotificationPayload({
            notification: {
                room_id: "!r:example.org",
                event_id: "$ev",
                sender: "@alice:example.org",
                sender_display_name: "A".repeat(5000),
                room_name: "R".repeat(5000),
                room_alias: "#" + "L".repeat(5000),
                membership: "join" + "M".repeat(5000),
                type: "m.room.message",
                devices: [
                    {
                        app_id: "x",
                        pushkey: "p",
                        data: {
                            default_payload: {
                                quark_tag: "tag",
                                extra: "E".repeat(5000),
                            },
                        },
                    },
                ],
            },
        })!;
        expect(parsed.senderDisplayName).toHaveLength(5000);
        const payload = buildWebPushPayload(parsed, parsed.devices[0]);
        expect(payload.sender_display_name).toHaveLength(1024);
        expect(payload.extra).toHaveLength(1024);
        const bytes = serializeWebPushPayload(payload);
        expect(bytes).not.toBeNull();
        expect(bytes!.byteLength).toBeLessThanOrEqual(3800);
        const decoded = JSON.parse(new TextDecoder().decode(bytes!)) as Record<
            string,
            unknown
        >;
        expect(decoded).toMatchObject({
            room_id: "!r:example.org",
            event_id: "$ev",
            quark_tag: "tag",
        });
        expect(decoded.sender_display_name).toBeUndefined();
        expect(decoded.room_name).toBeUndefined();
        expect(decoded.room_alias).toBeUndefined();
        expect(decoded.extra).toHaveLength(1024);
    });
});

describe("parseNotificationPayload and truncation", () => {
    it("rejects missing notification, devices and malformed device fields", () => {
        expect(parseNotificationPayload(null)).toBeNull();
        expect(parseNotificationPayload({})).toBeNull();
        expect(parseNotificationPayload({ notification: {} })).toBeNull();
        expect(
            parseNotificationPayload({
                notification: { devices: [{ app_id: 1, pushkey: "x" }] },
            }),
        ).toBeNull();
        expect(
            parseNotificationPayload({
                notification: { devices: [{ app_id: "a", pushkey: 2 }] },
            }),
        ).toBeNull();
    });

    it("truncates UTF-8 without splitting codepoints", () => {
        expect(truncateUtf8("abc", 10)).toBe("abc");
        const cut = truncateUtf8("aé", 2);
        expect(new TextEncoder().encode(cut).byteLength).toBeLessThanOrEqual(2);
        expect(cut).toBe("a");
    });

    it("ignores invalid counts", () => {
        const parsed = parseNotificationPayload({
            notification: {
                counts: { unread: -1, missed_calls: 1.5 },
                devices: [{ app_id: "a", pushkey: "p" }],
            },
        })!;
        expect(parsed.unread).toBeNull();
        expect(parsed.missedCalls).toBeNull();
    });
});

describe("VAPID", () => {
    it("loads the raw key, derives the public key and signs a JWT", async () => {
        const key = ecKeyPair();
        const config = await loadVapidConfig(
            key.rawPrivate,
            "admin@example.org",
        );
        expect(config.subject).toBe("mailto:admin@example.org");
        expect(config.publicKey).toBe(
            base64UrlEncode(
                new Uint8Array([
                    0x04,
                    ...base64UrlDecode(key.x),
                    ...base64UrlDecode(key.y),
                ]),
            ),
        );

        const now = Date.UTC(2026, 11, 26, 12, 0, 0);
        const header = await createVapidAuthorization(
            "https://fcm.googleapis.com/fcm/send/abc",
            config,
            now,
        );
        const match = /^vapid t=([^,]+), k=(.+)$/.exec(header);
        expect(match).not.toBeNull();
        expect(match![2]).toBe(config.publicKey);
        const parts = match![1].split(".");
        expect(parts).toHaveLength(3);
        const jwtHeader = JSON.parse(
            new TextDecoder().decode(base64UrlDecode(parts[0])),
        );
        const claims = JSON.parse(
            new TextDecoder().decode(base64UrlDecode(parts[1])),
        );
        expect(jwtHeader).toEqual({ typ: "JWT", alg: "ES256" });
        expect(claims.aud).toBe("https://fcm.googleapis.com");
        expect(claims.sub).toBe("mailto:admin@example.org");
        expect(claims.exp).toBe(Math.floor(now / 1000) + 12 * 3600);

        const publicKey = await crypto.subtle.importKey(
            "jwk",
            {
                kty: "EC",
                crv: "P-256",
                x: key.x,
                y: key.y,
            },
            { name: "ECDSA", namedCurve: "P-256" },
            false,
            ["verify"],
        );
        const verified = await crypto.subtle.verify(
            { name: "ECDSA", hash: "SHA-256" },
            publicKey,
            buf(base64UrlDecode(parts[2])),
            new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
        );
        expect(verified).toBe(true);
    });

    it("accepts a PKCS#8 PEM private key", async () => {
        const key = ecKeyPair();
        const config = await loadVapidConfig(key.pem, "mailto:a@b.c");
        expect(config.subject).toBe("mailto:a@b.c");
        expect(config.publicKey).toBe(
            base64UrlEncode(
                new Uint8Array([
                    0x04,
                    ...base64UrlDecode(key.x),
                    ...base64UrlDecode(key.y),
                ]),
            ),
        );
    });

    it("wraps a raw key in DER with minimal length bytes", async () => {
        // Node accepts a long-form length that the Workers runtime rejects.
        const spy = vi.spyOn(crypto.subtle, "importKey");
        await loadVapidConfig(ecKeyPair().rawPrivate, "admin@example.org");
        const der = new Uint8Array(spy.mock.calls[0][1] as ArrayBuffer);
        spy.mockRestore();
        expect(Array.from(der.subarray(0, 2))).toEqual([0x30, der.length - 2]);
    });

    it("rejects missing and invalid configuration", async () => {
        await expect(loadVapidConfig("", "a@b.c")).rejects.toThrow(
            /VAPID_PRIVATE_KEY/,
        );
        await expect(loadVapidConfig("abc", "a@b.c")).rejects.toThrow();
        const key = ecKeyPair();
        await expect(
            loadVapidConfig(key.rawPrivate, "not an email"),
        ).rejects.toThrow(/VAPID_CONTACT_EMAIL/);
        await expect(
            loadVapidConfig(key.rawPrivate, "http://example.org"),
        ).rejects.toThrow(/VAPID_CONTACT_EMAIL/);
    });
});

async function hkdf(
    ikm: Uint8Array,
    salt: Uint8Array,
    info: Uint8Array,
    bits: number,
): Promise<Uint8Array> {
    const key = await crypto.subtle.importKey(
        "raw",
        ikm.buffer.slice(
            ikm.byteOffset,
            ikm.byteOffset + ikm.byteLength,
        ) as ArrayBuffer,
        "HKDF",
        false,
        ["deriveBits"],
    );
    return new Uint8Array(
        await crypto.subtle.deriveBits(
            {
                name: "HKDF",
                hash: "SHA-256",
                salt: salt.buffer.slice(
                    salt.byteOffset,
                    salt.byteOffset + salt.byteLength,
                ) as ArrayBuffer,
                info: info.buffer.slice(
                    info.byteOffset,
                    info.byteOffset + info.byteLength,
                ) as ArrayBuffer,
            },
            key,
            bits,
        ),
    );
}

describe("encryptWebPushPayload", () => {
    it("produces RFC 8291 aes128gcm ciphertext the browser can decrypt", async () => {
        const ua = await crypto.subtle.generateKey(
            { name: "ECDH", namedCurve: "P-256" },
            true,
            ["deriveBits"],
        );
        const uaPublic = new Uint8Array(
            await crypto.subtle.exportKey("raw", ua.publicKey),
        );
        const authSecret = crypto.getRandomValues(new Uint8Array(16));
        const payload = new TextEncoder().encode('{"room_id":"!r"}');

        const body = await encryptWebPushPayload(
            payload,
            base64UrlEncode(uaPublic),
            base64UrlEncode(authSecret),
        );
        expect(body.byteLength).toBe(86 + payload.byteLength + 1 + 16);
        const salt = body.slice(0, 16);
        expect(new DataView(body.buffer).getUint32(16, false)).toBe(4096);
        expect(body[20]).toBe(65);
        const asPublic = body.slice(21, 86);
        expect(asPublic[0]).toBe(0x04);
        const ciphertext = body.slice(86);

        const asKey = await crypto.subtle.importKey(
            "raw",
            asPublic.buffer.slice(
                asPublic.byteOffset,
                asPublic.byteOffset + asPublic.byteLength,
            ) as ArrayBuffer,
            { name: "ECDH", namedCurve: "P-256" },
            false,
            [],
        );
        const shared = new Uint8Array(
            await crypto.subtle.deriveBits(
                { name: "ECDH", public: asKey },
                ua.privateKey,
                256,
            ),
        );
        const enc = new TextEncoder();
        const info = new Uint8Array(14 + uaPublic.length + asPublic.length);
        info.set(enc.encode("WebPush: info\0"), 0);
        info.set(uaPublic, 14);
        info.set(asPublic, 14 + uaPublic.length);
        const ikm = await hkdf(shared, authSecret, info, 256);
        const cek = await hkdf(
            ikm,
            salt,
            enc.encode("Content-Encoding: aes128gcm\0"),
            128,
        );
        const nonce = await hkdf(
            ikm,
            salt,
            enc.encode("Content-Encoding: nonce\0"),
            96,
        );
        const aesKey = await crypto.subtle.importKey(
            "raw",
            cek.buffer.slice(
                cek.byteOffset,
                cek.byteOffset + cek.byteLength,
            ) as ArrayBuffer,
            "AES-GCM",
            false,
            ["decrypt"],
        );
        const plaintext = new Uint8Array(
            await crypto.subtle.decrypt(
                {
                    name: "AES-GCM",
                    iv: nonce.buffer.slice(
                        nonce.byteOffset,
                        nonce.byteOffset + nonce.byteLength,
                    ) as ArrayBuffer,
                },
                aesKey,
                ciphertext.buffer.slice(
                    ciphertext.byteOffset,
                    ciphertext.byteOffset + ciphertext.byteLength,
                ) as ArrayBuffer,
            ),
        );
        expect([...plaintext.slice(0, -1)]).toEqual([...payload]);
        expect(plaintext[plaintext.length - 1]).toBe(0x02);
    });

    it("rejects invalid subscription keys", async () => {
        const payload = new TextEncoder().encode("{}");
        await expect(
            encryptWebPushPayload(
                payload,
                base64UrlEncode(new Uint8Array(10)),
                base64UrlEncode(new Uint8Array(16)),
            ),
        ).rejects.toThrow(/p256dh/);
        const ua = await crypto.subtle.generateKey(
            { name: "ECDH", namedCurve: "P-256" },
            true,
            ["deriveBits"],
        );
        const uaPublic = new Uint8Array(
            await crypto.subtle.exportKey("raw", ua.publicKey),
        );
        await expect(
            encryptWebPushPayload(
                payload,
                base64UrlEncode(uaPublic),
                base64UrlEncode(new Uint8Array(8)),
            ),
        ).rejects.toThrow(/auth/);
    });
});

describe("FCM service account", () => {
    const rsa = rsaKeyPair();

    it("parses and validates the service account JSON", () => {
        const account = parseFcmServiceAccount(
            JSON.stringify({
                client_email: "push@quark.iam.gserviceaccount.com",
                private_key: rsa.privateKey,
                project_id: "quark-test",
            }),
        );
        expect(account).toMatchObject({
            clientEmail: "push@quark.iam.gserviceaccount.com",
            projectId: "quark-test",
            tokenUri: "https://oauth2.googleapis.com/token",
        });
        expect(() => parseFcmServiceAccount("{")).toThrow(
            /FCM_SERVICE_ACCOUNT_JSON/,
        );
        expect(() => parseFcmServiceAccount("{}")).toThrow(
            /FCM_SERVICE_ACCOUNT_JSON/,
        );
        expect(() =>
            parseFcmServiceAccount(
                JSON.stringify({
                    client_email: "a@b",
                    private_key: "k",
                    project_id: "p",
                    token_uri: "http://oauth2.googleapis.com/token",
                }),
            ),
        ).toThrow(/https/);
    });

    it("signs an RS256 token endpoint assertion", async () => {
        const account = parseFcmServiceAccount(
            JSON.stringify({
                client_email: "push@quark.iam.gserviceaccount.com",
                private_key: rsa.privateKey,
                project_id: "quark-test",
            }),
        );
        const now = Date.UTC(2026, 11, 26, 12, 0, 0);
        const jwt = await createServiceAccountJwt(account, now);
        const parts = jwt.split(".");
        expect(parts).toHaveLength(3);
        expect(
            JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0]))),
        ).toEqual({ alg: "RS256", typ: "JWT" });
        expect(
            JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1]))),
        ).toEqual({
            iss: "push@quark.iam.gserviceaccount.com",
            scope: "https://www.googleapis.com/auth/firebase.messaging",
            aud: "https://oauth2.googleapis.com/token",
            iat: Math.floor(now / 1000),
            exp: Math.floor(now / 1000) + 3600,
        });
        const publicKey = await crypto.subtle.importKey(
            "spki",
            (() => {
                const b64 = rsa.publicKey
                    .replace(/-----BEGIN PUBLIC KEY-----/g, "")
                    .replace(/-----END PUBLIC KEY-----/g, "")
                    .replace(/\s+/g, "");
                const bin = atob(b64);
                const out = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
                return out.buffer.slice(0) as ArrayBuffer;
            })(),
            { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
            false,
            ["verify"],
        );
        const verified = await crypto.subtle.verify(
            "RSASSA-PKCS1-v1_5",
            publicKey,
            buf(base64UrlDecode(parts[2])),
            new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
        );
        expect(verified).toBe(true);
    });
});

describe("handlePushGateway", () => {
    const rsa = rsaKeyPair();
    const vapid = ecKeyPair();
    const secretToken = "gateway-secret";
    const notifyUrl = `https://quark.example.org/_matrix/push/v1/notify?token=${secretToken}`;
    let subscription: { p256dh: string; auth: string };

    beforeAll(async () => {
        const ua = await crypto.subtle.generateKey(
            { name: "ECDH", namedCurve: "P-256" },
            true,
            ["deriveBits"],
        );
        subscription = {
            p256dh: base64UrlEncode(
                new Uint8Array(
                    await crypto.subtle.exportKey("raw", ua.publicKey),
                ),
            ),
            auth: base64UrlEncode(crypto.getRandomValues(new Uint8Array(16))),
        };
    });

    function env(overrides: PushGatewayEnv = {}): PushGatewayEnv {
        return {
            PUSH_TOKEN: secretToken,
            FCM_SERVICE_ACCOUNT_JSON: JSON.stringify({
                client_email: "push@quark.iam.gserviceaccount.com",
                private_key: rsa.privateKey,
                project_id: "quark-test",
            }),
            VAPID_PRIVATE_KEY: vapid.rawPrivate,
            VAPID_CONTACT_EMAIL: "admin@example.org",
            ...overrides,
        };
    }

    function notify(devices: unknown[]) {
        return new Request(notifyUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                notification: {
                    ...PAYLOAD.notification,
                    devices,
                },
            }),
        });
    }

    function webPushDevice() {
        return {
            app_id: "com.fatihertem.quark.webpush",
            pushkey: subscription.p256dh,
            data: {
                endpoint: "https://fcm.googleapis.com/fcm/send/sub-1",
                auth: subscription.auth,
                default_payload: { quark_tag: "tag-web" },
            },
        };
    }

    beforeEach(() => {
        clearPushGatewayCaches();
        vi.restoreAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    it("rejects requests without access configuration or a valid token", async () => {
        const noAccess = await handlePushGateway(
            new Request("https://quark.example.org/_matrix/push/v1/notify", {
                method: "POST",
                body: "{}",
            }),
            {},
        );
        expect(noAccess.status).toBe(503);

        const wrongToken = await handlePushGateway(
            new Request(
                "https://quark.example.org/_matrix/push/v1/notify?token=wrong",
                { method: "POST", body: "{}" },
            ),
            env(),
        );
        expect(wrongToken.status).toBe(403);

        const byIp = await handlePushGateway(
            new Request("https://quark.example.org/_matrix/push/v1/notify", {
                method: "POST",
                headers: { "CF-Connecting-IP": "203.0.113.5" },
                body: "{}",
            }),
            { PUSH_ALLOWED_IPS: "203.0.113.5" },
        );
        expect(byIp.status).toBe(400);
    });

    it("rejects wrong methods, paths and invalid JSON", async () => {
        expect(
            (
                await handlePushGateway(
                    new Request(notifyUrl, { method: "GET" }),
                    env(),
                )
            ).status,
        ).toBe(405);
        expect(
            (
                await handlePushGateway(
                    new Request(
                        "https://quark.example.org/_matrix/push/v1/other",
                        { method: "POST", body: "{}" },
                    ),
                    env(),
                )
            ).status,
        ).toBe(404);
        expect(
            (
                await handlePushGateway(
                    new Request(notifyUrl, { method: "POST", body: "{" }),
                    env(),
                )
            ).status,
        ).toBe(400);
        expect(
            (
                await handlePushGateway(
                    new Request(notifyUrl, {
                        method: "POST",
                        body: JSON.stringify({ notification: {} }),
                    }),
                    env(),
                )
            ).status,
        ).toBe(400);
    });

    it("dispatches FCM and Web Push, using a cached OAuth token", async () => {
        const calls: Array<{ url: string; init?: RequestInit }> = [];
        const fetchFn = vi.fn(
            async (input: RequestInfo | URL, init?: RequestInit) => {
                const url = String(input);
                calls.push({ url, init });
                if (url === "https://oauth2.googleapis.com/token") {
                    return new Response(
                        JSON.stringify({
                            access_token: "fcm-access",
                            expires_in: 3600,
                        }),
                        {
                            status: 200,
                            headers: { "Content-Type": "application/json" },
                        },
                    );
                }
                if (url.endsWith("/messages:send")) {
                    return new Response("{}", { status: 200 });
                }
                if (url.endsWith("/fcm/send/sub-1")) {
                    return new Response("", { status: 201 });
                }
                throw new Error(`unexpected fetch ${url}`);
            },
        );

        const res = await handlePushGateway(
            notify([
                {
                    app_id: "com.fatihertem.quark",
                    pushkey: "fcm-token",
                    data: { default_payload: { quark_tag: "tag-fcm" } },
                },
                webPushDevice(),
            ]),
            env(),
            {
                fetchFn: fetchFn as unknown as typeof fetch,
                now: 1_700_000_000_000,
            },
        );
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ rejected: [] });
        expect(calls).toHaveLength(3);

        const fcmCall = calls.find((c) => c.url.endsWith("/messages:send"))!;
        expect(fcmCall.url).toBe(
            "https://fcm.googleapis.com/v1/projects/quark-test/messages:send",
        );
        expect(fcmCall.init?.headers).toMatchObject({
            Authorization: "Bearer fcm-access",
        });
        const fcmBody = JSON.parse(String(fcmCall.init?.body));
        expect(fcmBody).toEqual({
            message: {
                token: "fcm-token",
                android: { priority: "high" },
                data: expect.objectContaining({
                    quark_tag: "tag-fcm",
                    event_id: "$ev:example.org",
                    room_id: "!room:example.org",
                    unread: "3",
                }),
            },
        });

        const webCall = calls.find((c) => c.url.endsWith("/fcm/send/sub-1"))!;
        expect(webCall.url).toBe("https://fcm.googleapis.com/fcm/send/sub-1");
        const headers = webCall.init?.headers as Record<string, string>;
        expect(headers["Content-Encoding"]).toBe("aes128gcm");
        expect(headers.Authorization).toMatch(/^vapid t=.+, k=[A-Za-z0-9_-]+$/);
        expect(headers.TTL).toBe("900");
        expect(webCall.init?.redirect).toBe("manual");
        expect(webCall.init?.body).toBeInstanceOf(Uint8Array);

        const second = await handlePushGateway(
            notify([
                {
                    app_id: "com.fatihertem.quark",
                    pushkey: "fcm-token",
                    data: { default_payload: { quark_tag: "tag-fcm" } },
                },
            ]),
            env(),
            {
                fetchFn: fetchFn as unknown as typeof fetch,
                now: 1_700_000_001_000,
            },
        );
        expect(second.status).toBe(200);
        expect(calls.filter((c) => c.url.includes("oauth2")).length).toBe(1);
    });

    it("reports rejected pushkeys for unregistered tokens and subscriptions", async () => {
        const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "https://oauth2.googleapis.com/token") {
                return new Response(
                    JSON.stringify({
                        access_token: "fcm-access",
                        expires_in: 3600,
                    }),
                    { status: 200 },
                );
            }
            if (url.endsWith("/messages:send")) {
                return new Response(
                    JSON.stringify({
                        error: {
                            status: "NOT_FOUND",
                            details: [{ errorCode: "UNREGISTERED" }],
                        },
                    }),
                    { status: 404 },
                );
            }
            if (url.endsWith("/fcm/send/sub-1")) {
                return new Response("", { status: 410 });
            }
            throw new Error(`unexpected fetch ${url}`);
        });

        const res = await handlePushGateway(
            notify([
                {
                    app_id: "com.fatihertem.quark",
                    pushkey: "dead-fcm-token",
                    data: { default_payload: { quark_tag: "t" } },
                },
                webPushDevice(),
            ]),
            env(),
            { fetchFn: fetchFn as unknown as typeof fetch },
        );
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({
            rejected: ["dead-fcm-token", subscription.p256dh],
        });
    });

    it("fails closed with 503 when the FCM service account is missing", async () => {
        const fetchFn = vi.fn();
        const res = await handlePushGateway(
            notify([
                {
                    app_id: "com.fatihertem.quark",
                    pushkey: "fcm-token",
                    data: {},
                },
            ]),
            env({ FCM_SERVICE_ACCOUNT_JSON: "" }),
            { fetchFn: fetchFn as unknown as typeof fetch },
        );
        expect(res.status).toBe(503);
        expect(fetchFn).not.toHaveBeenCalled();
    });

    it("fails closed with 503 when the VAPID key is missing", async () => {
        const fetchFn = vi.fn();
        const res = await handlePushGateway(
            notify([webPushDevice()]),
            env({ VAPID_PRIVATE_KEY: "" }),
            { fetchFn: fetchFn as unknown as typeof fetch },
        );
        expect(res.status).toBe(503);
        expect(fetchFn).not.toHaveBeenCalled();
    });

    it("returns 502 when Google rejects the OAuth credentials", async () => {
        const fetchFn = vi.fn(async () => new Response("", { status: 500 }));
        const res = await handlePushGateway(
            notify([
                {
                    app_id: "com.fatihertem.quark",
                    pushkey: "fcm-token",
                    data: {},
                },
            ]),
            env(),
            { fetchFn: fetchFn as unknown as typeof fetch },
        );
        expect(res.status).toBe(502);
    });

    function upstream(status: number) {
        return vi.fn(async (input: RequestInfo | URL) =>
            String(input) === "https://oauth2.googleapis.com/token"
                ? new Response(JSON.stringify({ access_token: "fcm-access" }))
                : new Response("", { status }),
        ) as unknown as typeof fetch;
    }

    const fcmDevice = {
        app_id: "com.fatihertem.quark",
        pushkey: "fcm-token",
        data: {},
    };

    it.each([401, 403, 408, 429, 500, 503])(
        "returns 502 so the homeserver retries after a %i",
        async (status) => {
            for (const device of [fcmDevice, webPushDevice()]) {
                const res = await handlePushGateway(notify([device]), env(), {
                    fetchFn: upstream(status),
                });
                expect(res.status).toBe(502);
            }
            expect(console.error).toHaveBeenCalled();
        },
    );

    it("logs and drops a delivery that would fail again", async () => {
        for (const device of [fcmDevice, webPushDevice()]) {
            const res = await handlePushGateway(notify([device]), env(), {
                fetchFn: upstream(400),
            });
            expect(res.status).toBe(200);
            expect(await res.json()).toEqual({ rejected: [] });
        }
        expect(console.error).toHaveBeenCalledTimes(2);
    });

    it("returns 502 when the push service cannot be reached", async () => {
        const fetchFn = vi.fn(async () => {
            throw new TypeError("offline");
        });
        const res = await handlePushGateway(notify([webPushDevice()]), env(), {
            fetchFn: fetchFn as unknown as typeof fetch,
        });
        expect(res.status).toBe(502);
    });

    it("skips disallowed Web Push hosts without rejecting the pusher", async () => {
        const fetchFn = vi.fn();
        const badDevice = webPushDevice();
        badDevice.data.endpoint = "https://fcm.googleapis.com.evil.example/x";
        const res = await handlePushGateway(notify([badDevice]), env(), {
            fetchFn: fetchFn as unknown as typeof fetch,
        });
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ rejected: [] });
        expect(fetchFn).not.toHaveBeenCalled();
    });

    it.each(["not a url", "http://fcm.googleapis.com/x"])(
        "rejects the unusable Web Push endpoint %s",
        async (endpoint) => {
            const fetchFn = vi.fn();
            const device = webPushDevice();
            device.data.endpoint = endpoint;
            const res = await handlePushGateway(notify([device]), env(), {
                fetchFn: fetchFn as unknown as typeof fetch,
            });
            expect(await res.json()).toEqual({
                rejected: [subscription.p256dh],
            });
            expect(fetchFn).not.toHaveBeenCalled();
        },
    );

    it("caps how many devices one request can name", async () => {
        const other = { app_id: "com.example.other", pushkey: "x" };
        for (const [length, status] of [
            [49, 200],
            [50, 400],
        ]) {
            const devices = Array.from({ length }, () => other);
            const res = await handlePushGateway(notify(devices), env());
            expect(res.status).toBe(status);
        }
    });

    it.each([
        ["a long body", "x".repeat(128 * 1024 + 1), {}],
        ["a large Content-Length", "{}", { "Content-Length": "200000" }],
    ])("refuses %s", async (_name, body, headers) => {
        const res = await handlePushGateway(
            new Request(notifyUrl, { method: "POST", headers, body }),
            env(),
        );
        expect(res.status).toBe(413);
    });

    it("answers 429 once the rate limit is used up", async () => {
        const limit = vi.fn(async () => ({ success: false }));
        const fetchFn = vi.fn();
        const res = await handlePushGateway(
            notify([webPushDevice()]),
            env({ PUSH_RATE_LIMITER: { limit } }),
            { fetchFn: fetchFn as unknown as typeof fetch },
        );
        expect(res.status).toBe(429);
        expect(limit).toHaveBeenCalledWith({ key: "unknown" });
        expect(fetchFn).not.toHaveBeenCalled();
    });

    it.each<[string, PushGatewayEnv, number]>([
        ["everything is set up", {}, 200],
        ["only Web Push is set up", { FCM_SERVICE_ACCOUNT_JSON: "" }, 200],
        ["no access rule is set", { PUSH_TOKEN: "" }, 503],
        [
            "no transport is set up",
            { FCM_SERVICE_ACCOUNT_JSON: "", VAPID_PRIVATE_KEY: "" },
            503,
        ],
        ["the VAPID key is broken", { VAPID_PRIVATE_KEY: "AAAA" }, 503],
        ["the FCM key is broken", { FCM_SERVICE_ACCOUNT_JSON: "{}" }, 503],
    ])("reports health when %s", async (_name, overrides, status) => {
        const res = await handlePushGateway(
            new Request("https://quark.example.org/health"),
            env(overrides),
        );
        expect(res.status).toBe(status);
        expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
    });

    it("allows only GET requests to the health endpoint", async () => {
        const res = await handlePushGateway(
            new Request("https://quark.example.org/health", {
                method: "POST",
            }),
            env(),
        );
        expect(res.status).toBe(405);
        expect(res.headers.get("Allow")).toBe("GET");
    });

    it("rate limits the public health endpoint", async () => {
        const limit = vi.fn(async () => ({ success: false }));
        const res = await handlePushGateway(
            new Request("https://quark.example.org/health", {
                headers: { "CF-Connecting-IP": "192.0.2.1" },
            }),
            env({ PUSH_RATE_LIMITER: { limit } }),
        );
        expect(res.status).toBe(429);
        expect(limit).toHaveBeenCalledWith({ key: "192.0.2.1" });
    });

    it("ignores devices for other apps", async () => {
        const fetchFn = vi.fn();
        const res = await handlePushGateway(
            notify([{ app_id: "com.example.other", pushkey: "x" }]),
            env(),
            { fetchFn: fetchFn as unknown as typeof fetch },
        );
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ rejected: [] });
        expect(fetchFn).not.toHaveBeenCalled();
    });
});
