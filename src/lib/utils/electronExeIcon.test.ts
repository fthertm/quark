import { describe, it, expect, afterEach } from "vitest";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { createRequire } from "module";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const {
    peIcon,
    dibToPng,
    steamGamePath,
    windowsSteamRoots,
    windowsSteamIcon,
} = require(join(__dirname, "../../../electron/exeIcon.cjs"));

type HostRun = (file: string, args: string[]) => Promise<string>;
const b64 = (s: string) => Buffer.from(s).toString("base64");

const dirs: string[] = [];
afterEach(() => {
    for (const d of dirs.splice(0)) rmSync(d, { recursive: true });
});
const tmp = () => {
    const d = mkdtempSync(join(tmpdir(), "quark-exeicon-"));
    dirs.push(d);
    return d;
};

/** A minimal PNG header (signature + IHDR width/height) with a payload. */
function fakePng(width: number): Buffer {
    const b = Buffer.alloc(40);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b);
    b.writeUInt32BE(13, 8);
    b.write("IHDR", 12, "ascii");
    b.writeUInt32BE(width, 16);
    b.writeUInt32BE(width, 20);
    return b;
}

/** A tiny PE32+ file whose .rsrc holds the given RT_ICON payloads. */
function fakeExe(icons: Buffer[]): Buffer {
    const rsrcRva = 0x1000;
    const rsrcRaw = 0x200;
    // Resource tree: root(type) -> RT_ICON dir(name ids) -> lang dir -> data
    const n = icons.length;
    const rootSize = 16 + 8;
    const typeDirSize = 16 + 8 * n;
    const langDirSize = 16 + 8;
    const entriesBase = rootSize + typeDirSize + langDirSize * n;
    const dataBase = entriesBase + 16 * n;
    const rsrc = Buffer.alloc(
        dataBase + icons.reduce((a, i) => a + i.length, 0),
    );
    rsrc.writeUInt16LE(1, 14); // root: one id entry
    rsrc.writeUInt32LE(3, 16); // RT_ICON
    rsrc.writeUInt32LE((0x80000000 | rootSize) >>> 0, 20);
    rsrc.writeUInt16LE(n, rootSize + 14);
    let dataAt = dataBase;
    icons.forEach((icon, i) => {
        const langAt = rootSize + typeDirSize + langDirSize * i;
        rsrc.writeUInt32LE(i + 1, rootSize + 16 + i * 8);
        rsrc.writeUInt32LE((0x80000000 | langAt) >>> 0, rootSize + 20 + i * 8);
        rsrc.writeUInt16LE(1, langAt + 14);
        rsrc.writeUInt32LE(0x409, langAt + 16);
        rsrc.writeUInt32LE(entriesBase + 16 * i, langAt + 20);
        rsrc.writeUInt32LE(rsrcRva + dataAt, entriesBase + 16 * i);
        rsrc.writeUInt32LE(icon.length, entriesBase + 16 * i + 4);
        icon.copy(rsrc, dataAt);
        dataAt += icon.length;
    });

    const optSize = 240;
    const head = Buffer.alloc(rsrcRaw);
    head.write("MZ", 0, "ascii");
    head.writeUInt32LE(0x80, 0x3c);
    head.writeUInt32LE(0x00004550, 0x80);
    head.writeUInt16LE(1, 0x80 + 6);
    head.writeUInt16LE(optSize, 0x80 + 20);
    const opt = 0x80 + 24;
    head.writeUInt16LE(0x20b, opt);
    head.writeUInt32LE(rsrcRva, opt + 112 + 16);
    head.writeUInt32LE(rsrc.length, opt + 112 + 20);
    const sec = opt + optSize;
    head.write(".rsrc", sec, "ascii");
    head.writeUInt32LE(rsrc.length, sec + 8);
    head.writeUInt32LE(rsrcRva, sec + 12);
    head.writeUInt32LE(rsrc.length, sec + 16);
    head.writeUInt32LE(rsrcRaw, sec + 20);
    return Buffer.concat([head, rsrc]);
}

describe("peIcon", () => {
    it("returns the largest PNG icon in the executable", () => {
        const dir = tmp();
        const exe = join(dir, "game.exe");
        writeFileSync(exe, fakeExe([fakePng(32), fakePng(256), fakePng(64)]));
        const icon = peIcon(exe);
        expect(icon).not.toBeNull();
        expect(icon.readUInt32BE(16)).toBe(256);
    });

    it("skips icons that are not PNG, and non-executables", () => {
        const dir = tmp();
        const exe = join(dir, "old.exe");
        writeFileSync(exe, fakeExe([Buffer.alloc(64, 1)]));
        expect(peIcon(exe)).toBeNull();
        const junk = join(dir, "junk.exe");
        writeFileSync(junk, "not an executable");
        expect(peIcon(junk)).toBeNull();
        expect(peIcon(join(dir, "missing.exe"))).toBeNull();
    });
});

/** A 2x2 32-bit DIB icon: opaque red, green / blue, transparent. */
function fakeDib(): Buffer {
    const b = Buffer.alloc(40 + 16 + 8);
    b.writeUInt32LE(40, 0);
    b.writeInt32LE(2, 4);
    b.writeInt32LE(4, 8); // height doubled
    b.writeUInt16LE(1, 12);
    b.writeUInt16LE(32, 14);
    // Rows are bottom-up, pixels BGRA: bottom row first.
    Buffer.from([255, 0, 0, 255, 0, 0, 0, 0]).copy(b, 40); // blue, clear
    Buffer.from([0, 0, 255, 255, 0, 255, 0, 255]).copy(b, 48); // red, green
    return b;
}

function decode(png: Buffer) {
    const zlib = require("zlib");
    expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    const w = png.readUInt32BE(16);
    const h = png.readUInt32BE(20);
    let pos = 8;
    const idat: Buffer[] = [];
    while (pos < png.length) {
        const len = png.readUInt32BE(pos);
        const type = png.subarray(pos + 4, pos + 8).toString();
        if (type === "IDAT") idat.push(png.subarray(pos + 8, pos + 8 + len));
        pos += len + 12;
    }
    const raw = zlib.inflateSync(Buffer.concat(idat));
    const px: number[][] = [];
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const o = y * (w * 4 + 1) + 1 + x * 4;
            px.push([...raw.subarray(o, o + 4)]);
        }
    return { w, h, px };
}

describe("bitmap icons", () => {
    it("converts a 32-bit DIB to a PNG with the right pixels", () => {
        const { w, h, px } = decode(dibToPng(fakeDib()));
        expect([w, h]).toEqual([2, 2]);
        expect(px).toEqual([
            [255, 0, 0, 255],
            [0, 255, 0, 255],
            [0, 0, 255, 255],
            [0, 0, 0, 0],
        ]);
    });

    it("rejects compressed or malformed bitmaps", () => {
        const bad = fakeDib();
        bad.writeUInt32LE(1, 16);
        expect(dibToPng(bad)).toBeNull();
        expect(dibToPng(Buffer.alloc(10))).toBeNull();
    });

    it("finds a bitmap icon inside an executable", () => {
        const dir = tmp();
        const exe = join(dir, "old.exe");
        writeFileSync(exe, fakeExe([fakeDib()]));
        const icon = peIcon(exe);
        expect(icon.readUInt32BE(16)).toBe(2);
    });
});

describe("Windows Steam icon", () => {
    /**
     * A Steam install at <pf>\Steam with its cache, and a game installed in a
     * library on another drive (<other>\steamapps). Built with the platform's
     * own separators, so on Windows the paths are real backslash paths.
     */
    function steamTree(home: string) {
        const pf = join(home, "Program Files (x86)");
        const other = join(home, "Games");
        mkdirSync(join(other, "steamapps/common/Cool Game/bin"), {
            recursive: true,
        });
        writeFileSync(
            join(other, "steamapps/appmanifest_4242.acf"),
            '"AppState"\n{\n\t"installdir"\t\t"Cool Game"\n}\n',
        );
        const cache = join(pf, "Steam/appcache/librarycache/4242");
        mkdirSync(cache, { recursive: true });
        writeFileSync(join(cache, `${"b".repeat(40)}.jpg`), "winjpeg");
        const exe = join(other, "steamapps/common/Cool Game/bin/Game.exe");
        writeFileSync(exe, "exe");
        return {
            pf,
            exe,
            env: { "ProgramFiles(x86)": pf, ProgramFiles: home },
        };
    }

    it("finds the game's icon in the default Steam install's cache", () => {
        const home = tmp();
        const { exe, env } = steamTree(home);
        const icon = windowsSteamIcon(exe, env);
        expect(icon?.type).toBe("image/jpeg");
        expect(Buffer.from(icon!.data).toString()).toBe("winjpeg");
    });

    it("returns null for an executable that is not in a Steam library", () => {
        const home = tmp();
        const { env } = steamTree(home);
        const loose = join(home, "Loose", "Game.exe");
        mkdirSync(join(home, "Loose"));
        writeFileSync(loose, "exe");
        expect(windowsSteamIcon(loose, env)).toBeNull();
        expect(windowsSteamIcon("", env)).toBeNull();
    });

    it("returns null when the game has no appmanifest or no cached icon", () => {
        const home = tmp();
        const { exe, env } = steamTree(home);
        const noManifest = join(home, "Games/steamapps/common/Other/Game.exe");
        mkdirSync(join(home, "Games/steamapps/common/Other"), {
            recursive: true,
        });
        writeFileSync(noManifest, "exe");
        expect(windowsSteamIcon(noManifest, env)).toBeNull();
        rmSync(join(home, "Program Files (x86)/Steam/appcache"), {
            recursive: true,
        });
        expect(windowsSteamIcon(exe, env)).toBeNull();
    });

    it("lists the default Steam folders, from the environment first", () => {
        const roots = windowsSteamRoots({
            "ProgramFiles(x86)": "D:\\PF",
            ProgramFiles: "D:\\PF",
        });
        expect(roots[0]).toBe(join("D:\\PF", "Steam"));
        expect(roots).toContain(join("C:\\Program Files (x86)", "Steam"));
        expect(roots).toContain(join("C:\\Program Files", "Steam"));
        expect(new Set(roots).size).toBe(roots.length);
    });

    it("splits Windows and POSIX game paths alike", () => {
        expect(
            steamGamePath(
                "D:\\SteamLibrary\\steamapps\\common\\Satisfactory\\FactoryGame.exe",
            ),
        ).toEqual({
            steamapps: "D:/SteamLibrary/steamapps",
            dir: "Satisfactory",
        });
        expect(
            steamGamePath("/home/u/steamapps/common/Sat/bin/Game.exe"),
        ).toEqual({ steamapps: "/home/u/steamapps", dir: "Sat" });
        expect(steamGamePath("D:\\Games\\Satisfactory.exe")).toBeNull();
    });
});
