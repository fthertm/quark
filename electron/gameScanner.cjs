// Notices games that are running by their executable, using Discord's list of
// detectable games (knownGames.cjs, downloaded on first use), so games that never report anything
// still show up. The matching follows arRPC's
// (https://github.com/OpenAsar/arrpc, MIT).
//
// Scanning is a look at every running process's path, so it only happens while
// the user has switched it on, and every game it finds is blocked from the
// profile until allowed.

const { execFile } = require("child_process");

const SCAN_EVERY_MS = 15_000;
const WINDOWS_LIST_TIMEOUT_MS = 10_000;

function run(file, args, opts = {}) {
    return new Promise((resolve, reject) => {
        execFile(
            file,
            args,
            { windowsHide: true, maxBuffer: 32 * 1024 * 1024, ...opts },
            (err, stdout) => (err ? reject(err) : resolve(String(stdout))),
        );
    });
}

/** [{ pid, paths: [candidate executable paths], args }] */
async function listProcesses() {
    return listWindows();
}

// Longest program path, in words, tried when a path may contain spaces.
const MAX_PATH_WORDS = 12;

async function listWindows() {
    // wmic is quick but is gone from newer Windows; PowerShell is everywhere.
    let useWmic = null;
    if (useWmic !== false) {
        try {
            const out = await run(
                "wmic",
                ["process", "get", "ProcessID,ExecutablePath", "/format:csv"],
                { timeout: WINDOWS_LIST_TIMEOUT_MS },
            );
            useWmic = true;
            return out
                .split(/\r?\n/)
                .map((line) => {
                    // Node,ExecutablePath,ProcessId (a path may hold commas).
                    const row = line.trim();
                    const last = row.lastIndexOf(",");
                    const first = row.indexOf(",");
                    if (first < 0 || last <= first) return null;
                    const pid = +row.slice(last + 1);
                    const exe = row.slice(first + 1, last);
                    return pid > 0 && exe ? { pid, paths: [exe] } : null;
                })
                .filter(Boolean);
        } catch (e) {
            if (e.code !== "ENOENT" && useWmic === true) throw e;
            useWmic = false;
        }
    }
    const out = await run(
        "powershell.exe",
        [
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            "Get-CimInstance Win32_Process -Property ProcessId,ExecutablePath,CommandLine | " +
                "Where-Object { $_.ExecutablePath } | " +
                "Select-Object ProcessId,ExecutablePath,CommandLine | ConvertTo-Json -Compress",
        ],
        { timeout: WINDOWS_LIST_TIMEOUT_MS },
    );
    const rows = JSON.parse(out || "[]");
    return (Array.isArray(rows) ? rows : [rows]).map((r) => ({
        pid: r.ProcessId,
        paths: [r.ExecutablePath],
        args: r.CommandLine ?? undefined,
    }));
}

const normalizePath = (p) => String(p).toLowerCase().replaceAll("\\", "/");

/**
 * Programs running now, one row per distinct executable, for picking a game
 * Discord's list does not know. Windows' own folder is left out.
 */
async function listPrograms() {
    const byPath = new Map();
    for (const proc of await listProcesses()) {
        // The longest .exe path, else the program (the first path).
        const exes = proc.paths.filter((p) => /\.exe$/i.test(p));
        const full = exes.length ? exes[exes.length - 1] : proc.paths[0];
        if (!full) continue;
        const key = normalizePath(full);
        if (key.startsWith("c:/windows/") || byPath.has(key)) continue;
        const base = full.split(/[\\/]/).pop() ?? full;
        byPath.set(key, { path: full, name: base.replace(/\.exe$/i, "") });
    }
    return [...byPath.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Every trailing piece of a path, with and without "64" markers. Empty pieces
 * (from doubled separators, as in ps's Windows paths) are skipped.
 */
function candidates(fullPath) {
    const parts = fullPath
        .toLowerCase()
        .replaceAll("\\", "/")
        .split("/")
        .filter(Boolean);
    const out = new Set();
    for (let i = 1; i <= parts.length; i++) {
        const tail = parts.slice(-i).join("/");
        out.add(tail);
        for (const marker of ["_64", ".x64", "x64", "64"])
            out.add(tail.replace(marker, ""));
    }
    return out;
}

/**
 * Adds to `seen` (game id -> path of its running executable) every game in
 * `byExe` (from knownGames.cjs) that one of the processes runs.
 */
function matchExecutables(procs, byExe, seen) {
    for (const proc of procs) {
        for (const full of proc.paths) {
            const tails = candidates(full);
            const lowerPath = full.toLowerCase().replaceAll("\\", "/");
            const baseName = lowerPath.split("/").pop();
            // Wine's own programs (c:\windows\system32\*.exe) are not games.
            const wineSystem = /(^|\/)(?:[a-z]:|drive_c)\/windows\//.test(
                lowerPath,
            );
            for (const tail of tails) {
                for (const exe of byExe.get(tail) ?? []) {
                    if (exe.exact && tail !== baseName) continue;
                    if (exe.wine && wineSystem) continue;
                    if (exe.args && proc.args && !proc.args.includes(exe.args))
                        continue;
                    if (!seen.has(exe.id)) seen.set(exe.id, full);
                }
            }
        }
    }
    return seen;
}

/**
 * `onActivity({ socketId, clientId, activity, name, icon })` fires when a game
 * starts (with a start time), when its matched details change, and with
 * `activity: null` once it is gone.
 */
function createGameScanner({
    onActivity,
    // () => Promise<{ byId, byExe }>, from knownGames.cjs.
    loadGames,
    log = () => {},
    // Games the user added by hand: [{ id, name, exe }], exe a full path.
    getCustomGames = () => [],
}) {
    let timer = null;
    let scanning = false;
    let running = false;
    const found = new Map(); // game id -> { startedAt, key }
    const status = { running: false, error: null };

    async function scan() {
        if (scanning || !running) return;
        scanning = true;
        try {
            const { byId, byExe } = await loadGames();
            const procs = await listProcesses();
            const seen = new Map(); // game id -> path of its running executable
            const custom = new Map(
                getCustomGames().map((g) => [
                    g.id,
                    { ...g, exe: normalizePath(g.exe) },
                ]),
            );
            for (const proc of procs) {
                for (const full of proc.paths) {
                    const norm = normalizePath(full);
                    for (const g of custom.values())
                        if (g.exe === norm) seen.set(g.id, full);
                }
            }
            matchExecutables(procs, byExe, seen);
            for (const [id, exePath] of seen) {
                const game = byId.get(id) ?? custom.get(id);
                if (!game) continue;
                const key = `${exePath}\0${game.name}\0${game.icon ?? ""}`;
                const prev = found.get(id);
                if (prev && prev.key === key) continue;
                const startedAt = prev ? prev.startedAt : Date.now();
                if (!prev) log("game started:", game.name);
                found.set(id, { startedAt, key });
                onActivity({
                    socketId: `scan-${id}`,
                    clientId: id,
                    exe: exePath,
                    activity: {
                        application_id: id,
                        name: game.name,
                        type: 0,
                        timestamps: { start: startedAt },
                        ...(game.icon
                            ? { assets: { large_image: `icon:${game.icon}` } }
                            : {}),
                    },
                });
            }
            for (const id of [...found.keys()]) {
                if (seen.has(id)) continue;
                found.delete(id);
                log(
                    "game stopped:",
                    (byId.get(id) ?? custom.get(id))?.name ?? id,
                );
                onActivity({
                    socketId: `scan-${id}`,
                    clientId: id,
                    activity: null,
                });
            }
            status.error = null;
        } catch (e) {
            status.error = String(e?.message || e);
        } finally {
            scanning = false;
        }
    }

    return {
        start() {
            if (running) return;
            running = true;
            status.running = true;
            void scan();
            timer = setInterval(scan, SCAN_EVERY_MS);
        },
        stop() {
            running = false;
            status.running = false;
            if (timer) clearInterval(timer);
            timer = null;
            for (const id of [...found.keys()]) {
                found.delete(id);
                onActivity({
                    socketId: `scan-${id}`,
                    clientId: id,
                    activity: null,
                });
            }
        },
        status: () => ({ ...status }),
        // For tests.
        _scan: scan,
    };
}

module.exports = {
    createGameScanner,
    listPrograms,
    candidates,
    matchExecutables,
};
