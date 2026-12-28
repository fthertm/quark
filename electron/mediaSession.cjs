// Now playing: what a media player is playing, shown as "Listening to" in rich
// presence (richPresence.cjs). Windows reads the system's media transport
// controls (SMTC); Linux reads MPRIS on the session bus. macOS reads the
// system's now-playing info through ungive/mediaremote-adapter, which loads
// the private MediaRemote framework via the system's entitled perl binary, so
// it works with any player, not just the two with a scripting dictionary.
//
// Only players that are PLAYING are reported. A paused, stopped or closed player
// is reported as null. onTrack({ playerId, playerName, track }) gets
//   track: { title, artist, album, durationMs, positionMs, startedAt, cover }
// or null, where startedAt = Date.now() - positionMs and cover is { type, data }
// (the album art, PNG/JPEG/WebP) or undefined.
//
// Windows reads go through one long-lived native helper,
// native/media-session/quark-media.exe (C++/WinRT, scripts/build-media-session.mjs).
// Its output is one JSON line per session and an end marker after each poll.

const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { fileURLToPath } = require("url");
const { connectStream, readVardict } = require("./dbusUtil.cjs");

const POLL_MS = 2000;
// Cover art: a file or download at most this big, and a Windows thumbnail
// (sent base64 in its line) at most SMTC_COVER_MAX bytes (COVER_MAX in
// quark-media.cpp).
const ART_MAX_BYTES = 4 * 1024 * 1024;
const ART_TIMEOUT_MS = 10_000;
const SMTC_COVER_MAX = 1536 * 1024;
const SMTC_COVER_B64_MAX = Math.ceil(SMTC_COVER_MAX / 3) * 4;
// The only host a player's https art is fetched from (Spotify's covers).
const ART_HOST = "i.scdn.co";
// A position further than this from where the last report puts it is a seek.
const SEEK_MS = 3000;
const CALL_TIMEOUT_MS = 5000;
// The helper may die once; a second death is given up on.
const RESTART_LIMIT = 1;
const MPRIS_PREFIX = "org.mpris.MediaPlayer2.";
const MPRIS_PATH = "/org/mpris/MediaPlayer2";
const ROOT_IFACE = "org.mpris.MediaPlayer2";
const PLAYER_IFACE = "org.mpris.MediaPlayer2.Player";

const text = (v) => (typeof v === "string" ? v.trim() : "");
/** A whole, non-negative number of milliseconds, or 0 when there is none. */
const ms = (v) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) && n > 0 ? n : 0;
};

/**
 * A name for a player from its app id: "Spotify.exe" -> "Spotify", a packaged
 * app "Publisher.Name_hash!App" -> "Name", a path -> its file name.
 */
function friendlyName(appId) {
    const raw = String(appId);
    let name = raw
        .split(/[\\/]/)
        .pop()
        .replace(/\.exe$/i, "");
    if (raw.includes("!")) {
        name = name
            .split("!")[0]
            .replace(/_[^.]*$/, "")
            .split(".")
            .pop();
    }
    return name.trim() || raw;
}

/** The image type of some bytes by their magic numbers, or null. */
function sniffImage(b) {
    if (
        b.length >= 8 &&
        b[0] === 0x89 &&
        b[1] === 0x50 &&
        b[2] === 0x4e &&
        b[3] === 0x47 &&
        b[4] === 0x0d &&
        b[5] === 0x0a &&
        b[6] === 0x1a &&
        b[7] === 0x0a
    )
        return "image/png";
    if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff)
        return "image/jpeg";
    if (
        b.length >= 12 &&
        b.toString("latin1", 0, 4) === "RIFF" &&
        b.toString("latin1", 8, 12) === "WEBP"
    )
        return "image/webp";
    return null;
}

/** { type, data } for bytes that are an image of one of `types`, else undefined. */
function coverOf(bytes, types = ["image/png", "image/jpeg", "image/webp"]) {
    const type = sniffImage(bytes);
    if (!type || !types.includes(type)) return undefined;
    return { type, data: new Uint8Array(bytes) };
}

/**
 * One line from the quark-media helper: a session as { end: false, playerId,
 * playerName, playing, title, artist, album, durationMs, positionMs, cover }, the
 * end of a poll as { end: true }, or null for anything else. `cover` is { type,
 * data } when the line carried a PNG or JPEG thumbnail that is not too big.
 */
function parseSmtcLine(line) {
    let msg;
    try {
        // A UTF-8 byte order mark may come first.
        msg = JSON.parse(String(line).replace(/^﻿/, ""));
    } catch {
        return null;
    }
    if (msg?.end === true) return { end: true };
    const appId = msg?.SourceAppUserModelId;
    if (typeof appId !== "string" || !appId) return null;
    let cover;
    if (
        typeof msg.cover === "string" &&
        msg.cover.length <= SMTC_COVER_B64_MAX
    ) {
        const bytes = Buffer.from(msg.cover, "base64");
        if (bytes.length <= SMTC_COVER_MAX)
            cover = coverOf(bytes, ["image/png", "image/jpeg"]);
    }
    return {
        end: false,
        playerId: appId.toLowerCase(),
        playerName: friendlyName(appId),
        playing: msg.playbackStatus === "Playing",
        title: text(msg.title),
        artist: text(msg.artist),
        album: text(msg.albumTitle),
        durationMs: ms(msg.endTimeMs),
        positionMs: ms(msg.positionMs),
        cover,
    };
}

/** Folders a player may keep cover art in, for file:// art URLs. */
function artFolders(env = process.env) {
    const home = os.homedir();
    return [
        os.tmpdir(),
        "/tmp",
        "/var/tmp",
        env.XDG_RUNTIME_DIR,
        env.XDG_CACHE_HOME || path.join(home, ".cache"),
        path.join(home, ".local", "share"),
        path.join(home, ".var", "app"),
        path.join(home, "snap"),
    ].filter(Boolean);
}

async function inArtFolder(file) {
    for (const dir of artFolders()) {
        let real;
        try {
            real = await fs.promises.realpath(dir);
        } catch {
            continue;
        }
        const rel = path.relative(real, file);
        if (rel && !rel.startsWith("..") && !path.isAbsolute(rel)) return true;
    }
    return false;
}

/**
 * The picture at an art URL as { type, data }, or undefined. A file:// URL is
 * read from disk, but only from a cache or temp folder (see artFolders). An https URL is fetched only from i.scdn.co, and
 * open.spotify.com/image/<id> is mapped to i.scdn.co/image/<id>; any other
 * host, scheme or port is refused, so an app cannot point this at the user's
 * network. Bytes that are not a PNG, JPEG or WebP are refused too.
 */
async function readArt(raw, doFetch) {
    let url;
    try {
        url = new URL(String(raw));
    } catch {
        return undefined;
    }
    if (url.protocol === "file:") {
        const file = await fs.promises.realpath(fileURLToPath(url));
        // Players keep covers in a cache or temp folder. Anywhere else (a photo
        // in Pictures, say) is not theirs to put on the profile.
        if (!(await inArtFolder(file))) return undefined;
        const st = await fs.promises.stat(file);
        if (!st.isFile() || st.size > ART_MAX_BYTES) return undefined;
        return coverOf(await fs.promises.readFile(file));
    }
    if (url.protocol !== "https:" || typeof doFetch !== "function")
        return undefined;
    if (url.hostname === "open.spotify.com") {
        const m = /^\/image\/([A-Za-z0-9]{8,64})$/.exec(url.pathname);
        if (!m) return undefined;
        url = new URL(`https://${ART_HOST}/image/${m[1]}`);
    }
    if (url.hostname !== ART_HOST || url.port || url.username || url.password)
        return undefined;
    const res = await doFetch(url.href, {
        signal: AbortSignal.timeout(ART_TIMEOUT_MS),
    });
    if (!res.ok) return undefined;
    // Redirects are followed, so check where it ended up.
    if (res.url && new URL(res.url).hostname !== ART_HOST) return undefined;
    if (Number(res.headers.get("content-length")) > ART_MAX_BYTES)
        return undefined;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > ART_MAX_BYTES) return undefined;
    return coverOf(bytes);
}

/**
 * Pictures per player, read only when the player's art URL changes: a player
 * keeps its picture until the URL changes, and a failed read is not retried
 * until then. keep() forgets the players not in the given set.
 */
function createArtCache(doFetch) {
    const byPlayer = new Map(); // key -> { url, cover }
    return {
        async cover(key, url) {
            if (!url) {
                byPlayer.delete(key);
                return undefined;
            }
            const held = byPlayer.get(key);
            if (held && held.url === url) return held.cover;
            let cover;
            try {
                cover = await readArt(url, doFetch);
            } catch {
                cover = undefined;
            }
            byPlayer.set(key, { url, cover });
            return cover;
        },
        keep(keys) {
            for (const key of byPlayer.keys())
                if (!keys.has(key)) byPlayer.delete(key);
        },
    };
}

/** "org.mpris.MediaPlayer2.vlc.instance42" -> "vlc". */
function mprisId(busName) {
    return busName
        .slice(MPRIS_PREFIX.length)
        .replace(/\.instance\d+$/, "")
        .toLowerCase();
}

/**
 * A player as a session, from its Player properties (read with readVardict,
 * so Metadata may still be the pairs it came in) and its MPRIS Identity.
 */
function parseMprisProps(busName, props, identity = "") {
    const md = Array.isArray(props.Metadata)
        ? readVardict(props.Metadata)
        : props.Metadata || {};
    const artist = md["xesam:artist"];
    const playerId = mprisId(busName);
    return {
        end: false,
        playerId,
        playerName: text(identity) || playerId,
        playing: props.PlaybackStatus === "Playing",
        title: text(md["xesam:title"]),
        // xesam:artist is a list of names.
        artist: Array.isArray(artist)
            ? artist.map(text).filter(Boolean).join(", ")
            : text(artist),
        album: text(md["xesam:album"]),
        // MPRIS counts in microseconds.
        durationMs: ms(Number(md["mpris:length"]) / 1000),
        positionMs: ms(Number(props.Position) / 1000),
        artUrl: text(md["mpris:artUrl"]) || undefined,
    };
}

/**
 * Turns each poll's sessions into onTrack calls, sending only what changed: a
 * new track, a resume, a seek, or a player that stopped. update() takes every
 * session seen in one poll; `now` is for tests.
 */
function createTrackDiffer(onTrack) {
    const shown = new Map(); // playerId -> { name, key, positionMs, at }
    // playerId -> { key, cover }: the cover of the track it was read for, kept
    // across polls, seeks and pauses of that same track.
    const covers = new Map();
    return {
        update(sessions, now = Date.now()) {
            const seen = new Set();
            for (const s of sessions) {
                if (seen.has(s.playerId)) continue;
                seen.add(s.playerId);
                const prev = shown.get(s.playerId);
                // A player with nothing to show is not listening to anything.
                if (!s.playing || !s.title) {
                    if (prev) {
                        shown.delete(s.playerId);
                        onTrack({
                            playerId: s.playerId,
                            playerName: s.playerName,
                            track: null,
                        });
                    }
                    continue;
                }
                const key = [s.title, s.artist, s.album, s.durationMs].join(
                    "\n",
                );
                // A new track has no cover unless this poll brought one.
                const held = covers.get(s.playerId);
                const cover =
                    s.cover ??
                    (held && held.key === key ? held.cover : undefined);
                covers.set(s.playerId, { key, cover });
                if (
                    prev &&
                    prev.key === key &&
                    Math.abs(
                        s.positionMs - (prev.positionMs + now - prev.at),
                    ) <= SEEK_MS
                )
                    continue;
                shown.set(s.playerId, {
                    name: s.playerName,
                    key,
                    positionMs: s.positionMs,
                    at: now,
                });
                onTrack({
                    playerId: s.playerId,
                    playerName: s.playerName,
                    track: {
                        title: s.title,
                        artist: s.artist,
                        album: s.album,
                        durationMs: s.durationMs,
                        positionMs: s.positionMs,
                        startedAt: now - s.positionMs,
                        cover,
                    },
                });
            }
            for (const [playerId, prev] of shown) {
                if (seen.has(playerId)) continue;
                shown.delete(playerId);
                onTrack({ playerId, playerName: prev.name, track: null });
            }
            for (const playerId of covers.keys())
                if (!seen.has(playerId)) covers.delete(playerId);
        },
    };
}

function startSmtc({ diff, status, log, mediaDir }) {
    let stopping = false;
    let child = null;
    let restarts = 0;
    const helper = path.join(
        mediaDir ||
            path.join(process.cwd(), "native", "media-session", "build"),
        "quark-media.exe",
    );
    if (!fs.existsSync(helper)) {
        log(
            "media",
            "quark-media.exe not built; run npm run build:media-session",
        );
        status.error = "media helper missing";
        return { stop() {} };
    }

    const spawnHelper = () => {
        // stdin stays open as a pipe: the helper exits when it closes, so it
        // cannot outlive Quark.
        const proc = spawn(helper, [], {
            windowsHide: true,
            stdio: ["pipe", "pipe", "pipe"],
        });
        child = proc;
        let buf = "";
        let batch = [];
        let stderr = "";
        proc.stdout.setEncoding("utf8");
        proc.stdout.on("data", (chunk) => {
            buf += chunk;
            for (let nl = buf.indexOf("\n"); nl >= 0; nl = buf.indexOf("\n")) {
                const msg = parseSmtcLine(buf.slice(0, nl));
                buf = buf.slice(nl + 1);
                if (msg?.end) {
                    diff.update(batch);
                    batch = [];
                } else if (msg) batch.push(msg);
            }
        });
        proc.stderr.on("data", (d) => {
            stderr = (stderr + d).slice(-500);
        });

        let dead = false;
        const died = (reason) => {
            if (dead || stopping) return;
            dead = true;
            if (restarts++ < RESTART_LIMIT) {
                log("media helper stopped, restarting:", reason);
                spawnHelper();
                return;
            }
            status.running = false;
            status.error = `media helper stopped: ${reason}`;
            diff.update([]);
        };
        proc.on("error", (e) => died(e.message));
        proc.on("exit", (code) => died(`exit ${code} ${stderr.trim()}`.trim()));
    };

    spawnHelper();
    return {
        stop() {
            stopping = true;
            child?.kill();
            child = null;
            diff.update([]);
        },
    };
}

/** A D-Bus method call as a promise of its reply's values. */
function call(bus, msg, onBus = false) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(
            () => reject(new Error(`${msg.member} timed out`)),
            CALL_TIMEOUT_MS,
        );
        const done = (err, ...res) => {
            clearTimeout(timer);
            if (err)
                reject(
                    new Error(`${err.name || "Error"}: ${err.message || ""}`),
                );
            else resolve(res);
        };
        if (onBus) bus.invokeDbus(msg, done);
        else bus.invoke(msg, done);
    });
}

const PROPS_IFACE = "org.freedesktop.DBus.Properties";

function startMpris({ diff, status, log, doFetch }) {
    let bus = null;
    let polling = false;
    let stopping = false;
    // Bus name -> its Identity (the name people know it by).
    const identities = new Map();
    const art = createArtCache(doFetch);

    async function connect() {
        const dbus = require("@homebridge/dbus-native");
        const b = dbus.createClient({
            stream: connectStream(process.env.DBUS_SESSION_BUS_ADDRESS),
            direct: true,
        });
        const drop = () => {
            if (bus === b) bus = null;
        };
        b.connection.on("error", drop);
        b.connection.on("end", drop);
        try {
            await call(b, { member: "Hello" }, true);
        } catch (e) {
            try {
                b.connection.end();
            } catch {}
            throw e;
        }
        bus = b;
    }

    async function readPlayer(name) {
        const [raw] = await call(bus, {
            destination: name,
            path: MPRIS_PATH,
            interface: PROPS_IFACE,
            member: "GetAll",
            signature: "s",
            body: [PLAYER_IFACE],
        });
        let identity = identities.get(name);
        if (identity === undefined) {
            // Only remembered once it is read; a failure is tried again later.
            try {
                const [root] = await call(bus, {
                    destination: name,
                    path: MPRIS_PATH,
                    interface: PROPS_IFACE,
                    member: "GetAll",
                    signature: "s",
                    body: [ROOT_IFACE],
                });
                identity = text(readVardict(root).Identity);
                identities.set(name, identity);
            } catch {
                identity = "";
            }
        }
        return parseMprisProps(name, readVardict(raw), identity);
    }

    async function poll() {
        if (polling || stopping) return;
        polling = true;
        try {
            if (!bus) await connect();
            const [names] = await call(bus, { member: "ListNames" }, true);
            const players = names.filter((n) => n.startsWith(MPRIS_PREFIX));
            for (const name of [...identities.keys()])
                if (!players.includes(name)) identities.delete(name);
            // One player failing must not stop the others being reported.
            const sessions = await Promise.all(
                players.map(async (name) => {
                    try {
                        const s = await readPlayer(name);
                        s.cover = await art.cover(name, s.artUrl);
                        return s;
                    } catch (e) {
                        log("media player", name, "unreadable:", e.message);
                        return null;
                    }
                }),
            );
            art.keep(new Set(players));
            if (stopping) return;
            diff.update(sessions.filter(Boolean));
            status.error = null;
        } catch (e) {
            if (stopping) return;
            status.error = String(e?.message || e);
            // Reconnect on the next poll.
            const dead = bus;
            bus = null;
            try {
                dead?.connection.end();
            } catch {}
        } finally {
            polling = false;
        }
    }

    void poll();
    const timer = setInterval(() => void poll(), POLL_MS);
    return {
        stop() {
            stopping = true;
            clearInterval(timer);
            const b = bus;
            bus = null;
            try {
                b?.connection.end();
            } catch {}
            diff.update([]);
        },
    };
}

/**
 * The media listener. `fetch` (net.fetch in the app) is what cover art from
 * i.scdn.co is downloaded with; without it only file:// art is read.
 * `mediaDir` is the folder holding quark-media.exe on Windows
 * (scripts/build-media-session.mjs).
 */
function createMediaSession({
    onTrack,
    log = () => {},
    fetch: doFetch,
    mediaDir,
}) {
    const diff = createTrackDiffer(onTrack);
    const status = { running: false, error: null };
    let impl = null;
    return {
        start() {
            if (status.running) return;
            impl?.stop();
            impl = null;
            status.error = null;
            if (process.platform === "win32")
                impl = startSmtc({ diff, status, log, mediaDir });
            else return;
            status.running = true;
        },
        stop() {
            impl?.stop();
            impl = null;
            status.running = false;
            status.error = null;
        },
        status: () => ({ ...status }),
    };
}

module.exports = {
    createMediaSession,
    createTrackDiffer,
    friendlyName,
    mprisId,
    parseMprisProps,
    parseSmtcLine,
    readArt,
};
