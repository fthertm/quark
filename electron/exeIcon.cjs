// Finds a real icon for a running game's executable on Windows.
//
//   1. Steam's own icon for the game, when the executable sits in a Steam
//      library (steamapps/common/<dir>), and
//   2. an icon stored in the resources of a Windows .exe (PNG-compressed or
//      an old-style bitmap, converted to PNG).
//
// Returns { type, data } like presenceImages expects, or null when nothing
// real is found, so the card shows no picture rather than a wrong one.

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const MAX_ICON_BYTES = 4 * 1024 * 1024;
const RT_ICON = 3;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// ── Steam library icons ───────────────────────────────────────────────────

function steamAppId(steamapps, dir) {
    let files;
    try {
        files = fs.readdirSync(steamapps);
    } catch {
        return null;
    }
    for (const f of files) {
        const m = /^appmanifest_(\d+)\.acf$/.exec(f);
        if (!m) continue;
        try {
            const text = fs.readFileSync(path.join(steamapps, f), "utf8");
            const install = /"installdir"\s+"([^"]*)"/i.exec(text);
            if (install && install[1].toLowerCase() === dir.toLowerCase())
                return m[1];
        } catch {
            // Unreadable manifest: try the next.
        }
    }
    return null;
}

/** Steam's default install folders on Windows, from the environment. */
function windowsSteamRoots(env) {
    const bases = [
        env["ProgramFiles(x86)"],
        env.ProgramFiles,
        "C:\\Program Files (x86)",
        "C:\\Program Files",
    ];
    return [
        ...new Set(bases.filter(Boolean).map((b) => path.join(b, "Steam"))),
    ];
}

/**
 * The steamapps folder and game folder name of an executable under
 * <library>\steamapps\common\<Game>\, with either kind of slash, or null.
 */
function steamGamePath(exe) {
    const norm = exe.replaceAll("\\", "/");
    const m = /^(.*\/steamapps)\/common\/([^/]+)\//i.exec(norm);
    return m ? { steamapps: m[1], dir: m[2] } : null;
}

/**
 * The icon Steam cached for the game this executable belongs to. `installRoots`
 * are Steam install folders whose appcache/librarycache is searched.
 */
function steamIcon(exe, installRoots) {
    const game = steamGamePath(exe);
    if (!game) return null;
    const appId = steamAppId(game.steamapps, game.dir);
    if (!appId) return null;
    // Libraries on other drives share the Steam install's cache.
    for (const root of [path.dirname(game.steamapps), ...installRoots]) {
        const dir = path.join(root, "appcache/librarycache", appId);
        const old = path.join(dir, `${appId}_icon.jpg`);
        try {
            if (fs.statSync(old).isFile())
                return { file: old, type: "image/jpeg" };
        } catch {
            // Not the older layout.
        }
        // Newer Steam keeps the small icon under its 40-hex content hash,
        // directly in the app's folder or one folder down.
        const hit = findHashedIcon(dir);
        if (hit) return hit;
    }
    return null;
}

function findHashedIcon(dir, depth = 0) {
    let entries;
    try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
        return null;
    }
    for (const e of entries) {
        if (e.isFile() && /^[0-9a-f]{40}\.jpg$/i.test(e.name))
            return { file: path.join(dir, e.name), type: "image/jpeg" };
    }
    if (depth < 1)
        for (const e of entries) {
            if (!e.isDirectory()) continue;
            const hit = findHashedIcon(path.join(dir, e.name), depth + 1);
            if (hit) return hit;
        }
    return null;
}

/** { type, data } for the Steam icon of a Windows executable, or null. */
function windowsSteamIcon(exe, env = process.env) {
    try {
        if (typeof exe !== "string" || !exe) return null;
        const icon = steamIcon(exe, windowsSteamRoots(env));
        return icon ? readIcon(icon) : null;
    } catch {
        return null;
    }
}

// ── Bitmap icons ──────────────────────────────────────────────────────────

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
});

function crc32(buf) {
    let c = 0xffffffff;
    for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
}

function encodePng(width, height, rgba) {
    const rows = Buffer.alloc((width * 4 + 1) * height);
    for (let y = 0; y < height; y++) {
        rgba.copy(rows, y * (width * 4 + 1) + 1, y * width * 4);
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // RGBA
    return Buffer.concat([
        PNG_MAGIC,
        pngChunk("IHDR", ihdr),
        pngChunk("IDAT", zlib.deflateSync(rows)),
        pngChunk("IEND", Buffer.alloc(0)),
    ]);
}

/**
 * An RT_ICON that holds a bitmap (a DIB with the height doubled, the colours
 * first and a 1-bit transparency mask after) as PNG bytes, or null for formats
 * not handled (compressed bitmaps, odd depths).
 */
function dibToPng(dib) {
    if (dib.length < 40 || dib.readUInt32LE(0) !== 40) return null;
    const width = dib.readInt32LE(4);
    const height = dib.readInt32LE(8) / 2;
    const bpp = dib.readUInt16LE(14);
    if (dib.readUInt32LE(16) !== 0) return null; // BI_RGB only
    if (width < 1 || width > 512 || height < 1 || height > 512) return null;
    if (![1, 4, 8, 24, 32].includes(bpp) || !Number.isInteger(height))
        return null;

    let paletteAt = 40;
    let colours = 0;
    if (bpp <= 8) {
        colours = dib.readUInt32LE(32) || 1 << bpp;
        if (colours > 1 << bpp) return null;
    }
    const xorAt = paletteAt + colours * 4;
    const xorStride = ((width * bpp + 31) >> 5) * 4;
    const andAt = xorAt + xorStride * height;
    const andStride = ((width + 31) >> 5) * 4;
    if (andAt > dib.length) return null;
    const hasMask = andAt + andStride * height <= dib.length;

    const rgba = Buffer.alloc(width * height * 4);
    let anyAlpha = false;
    for (let y = 0; y < height; y++) {
        const src = xorAt + (height - 1 - y) * xorStride; // rows run bottom-up
        for (let x = 0; x < width; x++) {
            const o = (y * width + x) * 4;
            let r,
                g,
                b,
                a = 255;
            if (bpp === 32 || bpp === 24) {
                const p = src + x * (bpp / 8);
                b = dib[p];
                g = dib[p + 1];
                r = dib[p + 2];
                if (bpp === 32) {
                    a = dib[p + 3];
                    if (a) anyAlpha = true;
                }
            } else {
                const bit = x * bpp;
                const byte = dib[src + (bit >> 3)];
                const idx = (byte >> (8 - bpp - (bit & 7))) & ((1 << bpp) - 1);
                if (idx >= colours) return null;
                const p = paletteAt + idx * 4;
                b = dib[p];
                g = dib[p + 1];
                r = dib[p + 2];
            }
            rgba[o] = r;
            rgba[o + 1] = g;
            rgba[o + 2] = b;
            rgba[o + 3] = a;
        }
    }
    // Old-style icons say "transparent" in the mask; 32-bit ones with real
    // alpha already say it themselves.
    if (hasMask && !(bpp === 32 && anyAlpha)) {
        for (let y = 0; y < height; y++) {
            const row = andAt + (height - 1 - y) * andStride;
            for (let x = 0; x < width; x++) {
                if (dib[row + (x >> 3)] & (0x80 >> (x & 7)))
                    rgba[(y * width + x) * 4 + 3] = 0;
                else if (bpp === 32) rgba[(y * width + x) * 4 + 3] = 255;
            }
        }
    }
    return encodePng(width, height, rgba);
}

// ── Icons inside a Windows executable ─────────────────────────────────

/** The largest icon in a PE file's resources, as PNG bytes, or null. */
function peIcon(exe) {
    let fd;
    try {
        fd = fs.openSync(exe, "r");
        const read = (pos, len) => {
            const buf = Buffer.alloc(len);
            const n = fs.readSync(fd, buf, 0, len, pos);
            return n === len ? buf : null;
        };

        const dos = read(0, 64);
        if (!dos || dos.readUInt16LE(0) !== 0x5a4d) return null; // "MZ"
        const peAt = dos.readUInt32LE(0x3c);
        const nt = read(peAt, 24);
        if (!nt || nt.readUInt32LE(0) !== 0x00004550) return null; // "PE\0\0"
        const sectionCount = nt.readUInt16LE(6);
        const optSize = nt.readUInt16LE(20);
        const opt = read(peAt + 24, optSize);
        if (!opt || sectionCount === 0 || sectionCount > 96) return null;
        const magic = opt.readUInt16LE(0);
        const dirsAt = magic === 0x20b ? 112 : magic === 0x10b ? 96 : -1;
        if (dirsAt < 0 || opt.length < dirsAt + 24) return null;
        const rsrcRva = opt.readUInt32LE(dirsAt + 16); // data directory 2
        if (!rsrcRva) return null;

        const table = read(peAt + 24 + optSize, sectionCount * 40);
        if (!table) return null;
        let base = null;
        let length = 0;
        for (let i = 0; i < sectionCount; i++) {
            const va = table.readUInt32LE(i * 40 + 12);
            const rawSize = table.readUInt32LE(i * 40 + 16);
            const rawPtr = table.readUInt32LE(i * 40 + 20);
            if (rsrcRva >= va && rsrcRva < va + rawSize) {
                base = rawPtr + (rsrcRva - va);
                length = Math.min(rawSize - (rsrcRva - va), MAX_ICON_BYTES);
                break;
            }
        }
        if (base === null || length < 16) return null;
        const rsrc = read(base, length);
        if (!rsrc) return null;

        const entriesAt = (off) => {
            if (off < 0 || off + 16 > rsrc.length) return [];
            const n = Math.min(
                rsrc.readUInt16LE(off + 12) + rsrc.readUInt16LE(off + 14),
                512,
            );
            const out = [];
            for (let i = 0; i < n; i++) {
                const at = off + 16 + i * 8;
                if (at + 8 > rsrc.length) break;
                const target = rsrc.readUInt32LE(at + 4);
                out.push({
                    id: rsrc.readUInt32LE(at),
                    sub: (target & 0x80000000) !== 0,
                    offset: target & 0x7fffffff,
                });
            }
            return out;
        };

        let best = null;
        for (const type of entriesAt(0)) {
            if (type.id !== RT_ICON || !type.sub) continue;
            for (const name of entriesAt(type.offset)) {
                if (!name.sub) continue;
                for (const lang of entriesAt(name.offset)) {
                    if (lang.sub || lang.offset + 8 > rsrc.length) continue;
                    const rva = rsrc.readUInt32LE(lang.offset);
                    const size = rsrc.readUInt32LE(lang.offset + 4);
                    const at = rva - rsrcRva;
                    if (at < 0 || size < 24 || at + size > rsrc.length)
                        continue;
                    if (size > MAX_ICON_BYTES) continue;
                    const data = rsrc.subarray(at, at + size);
                    let width;
                    let png = null;
                    if (data.subarray(0, 8).equals(PNG_MAGIC)) {
                        width = data.readUInt32BE(16);
                        png = data;
                    } else if (
                        data.length >= 40 &&
                        data.readUInt32LE(0) === 40
                    ) {
                        width = data.readInt32LE(4);
                    } else continue;
                    if (best && width <= best.width) continue;
                    png = png ?? dibToPng(data);
                    if (png) best = { width, data: png };
                }
            }
        }
        return best ? Buffer.from(best.data) : null;
    } catch {
        return null;
    } finally {
        if (fd !== undefined) {
            try {
                fs.closeSync(fd);
            } catch {
                // Nothing to do.
            }
        }
    }
}

function readIcon({ file, type }) {
    try {
        const data = fs.readFileSync(file);
        if (data.length && data.length <= MAX_ICON_BYTES)
            return { type, data: new Uint8Array(data) };
    } catch {
        // Unreadable: try the next source.
    }
    return null;
}

module.exports = {
    windowsSteamIcon,
    steamIcon,
    steamGamePath,
    steamAppId,
    windowsSteamRoots,
    findHashedIcon,
    readIcon,
    peIcon,
    dibToPng,
};
