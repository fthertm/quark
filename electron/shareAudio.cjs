// Screen-share audio choices: what the picker may offer and what a pick
// turns into. Pure (no Electron), so it is unit-tested
// (src/lib/utils/electronShareAudio.test.ts); the capture itself lives in
// appAudio.cjs.
//
// The picker sends one of:
//   "none"      no audio
//   "system"    everything the computer plays except Quark itself
//   "auto"      a window share: that window's application; a screen share:
//               the same as "system"
//   "app:<id>"  one application from the list this request was offered
// and gets back a plan for main.cjs:
//   { kind: "none" }
//   { kind: "loopback" }          Electron's own system loopback (Windows
//                                 before 10 2004, where it includes Quark)
//   { kind: "capture", target }   per-application capture (appAudio.cjs)

/** The HWND inside a Windows desktopCapturer window id ("window:<hwnd>:0"),
 *  as a decimal string, or null for screens and anything malformed. */
function windowSourceHwnd(sourceId) {
    const m = /^window:(\d{1,20}):\d+$/.exec(String(sourceId || ""));
    if (!m || /^0+$/.test(m[1])) return null;
    return m[1];
}

/**
 * @param {string} choice  the picker's answer (untrusted: from the renderer)
 * @param {string} sourceId  the granted video source
 * @param {{ system: "exclude-self" | "loopback" | null,
 *           systemTarget: object | null,  (null: Electron's loopback does it)
 *           windowTarget: (sourceId: string) => object | null }} caps
 * @param {Map<string, object>} appTargets  id -> target, as offered
 */
function resolveShareAudio(choice, sourceId, caps, appTargets) {
    const system = () => {
        if (caps.system === "exclude-self" && caps.systemTarget) {
            return { kind: "capture", target: caps.systemTarget };
        }
        if (caps.system) return { kind: "loopback" };
        return { kind: "none" };
    };
    if (choice === "system") return system();
    if (choice === "auto") {
        const target = caps.windowTarget?.(sourceId) ?? null;
        return target ? { kind: "capture", target } : system();
    }
    if (typeof choice === "string" && choice.startsWith("app:")) {
        const target = appTargets.get(choice.slice(4));
        return target ? { kind: "capture", target } : { kind: "none" };
    }
    return { kind: "none" };
}

/** The JSON `quark-app-audio list` prints, as picker entries. Invalid input
 *  gives an empty list rather than a throw. */
function parseWindowsSessions(json) {
    let parsed;
    try {
        parsed = JSON.parse(json);
    } catch {
        return [];
    }
    if (!parsed?.ok || !Array.isArray(parsed.sessions)) return [];
    const out = [];
    for (const s of parsed.sessions) {
        const pid = Number(s?.pid);
        if (!Number.isInteger(pid) || pid <= 0) continue;
        const name =
            typeof s.name === "string" && s.name.trim()
                ? s.name.trim()
                : typeof s.exe === "string"
                  ? s.exe
                  : `PID ${pid}`;
        out.push({
            id: `pid:${pid}`,
            name: name.slice(0, 128),
            active: s.active === true,
            target: { mode: "include", pid },
        });
    }
    // Playing now first, then by name; equal names keep their pid order.
    return out.sort(
        (a, b) =>
            Number(b.active) - Number(a.active) || a.name.localeCompare(b.name),
    );
}

module.exports = {
    windowSourceHwnd,
    resolveShareAudio,
    parseWindowsSessions,
};
