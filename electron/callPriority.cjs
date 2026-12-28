// Raise the OS scheduling priority of the processes a call runs through while
// one is connected, so heavy system load (a game, a build) takes CPU from
// something else first. Chromium already runs its audio output thread at a
// real-time priority, but capture processing (the mic chain's AudioWorklet in
// the renderer) and WebRTC's encode/network threads run at normal priority.
//
// The GPU process is raised ONLY while hardware video encoding is active
// (`includeGpu: true`): raising it during audio-only voice calls starves
// explorer.exe / DWM on Windows for zero voice-audio benefit (voice uses only
// AudioService, NetworkService, and the renderer's AudioWorklet).
//
// Windows: ABOVE_NORMAL priority class, no rights needed. Processes are put back
// when the call ends.
const fs = require("fs");
const os = require("os");

const RAISED = os.constants.priority.PRIORITY_ABOVE_NORMAL;

// Utility processes worth raising, by Chromium service name.
const SERVICES = new Set([
    "audio.mojom.AudioService",
    "network.mojom.NetworkService",
]);

function collectPidsFromMetrics(
    metrics,
    webContents,
    { includeGpu = false } = {},
) {
    const pids = new Set();
    const renderer = webContents?.getOSProcessId?.();
    if (renderer) pids.add(renderer);
    for (const m of metrics) {
        if (
            (includeGpu && m.type === "GPU") ||
            (m.type === "Utility" && SERVICES.has(m.serviceName))
        ) {
            pids.add(m.pid);
        }
    }
    return pids;
}

function callProcessPids(app, webContents, { includeGpu = false } = {}) {
    return collectPidsFromMetrics(app.getAppMetrics(), webContents, {
        includeGpu,
    });
}

function liveProcessPids(metrics, webContents) {
    const live = new Set();
    const renderer = webContents?.getOSProcessId?.();
    if (renderer) live.add(renderer);
    for (const m of metrics) {
        if (m && m.pid) live.add(m.pid);
    }
    return live;
}

const THREAD_SCAN_MS = 3000;

function createCallPriority(
    app,
    { getPriority = os.getPriority, setPriority = os.setPriority } = {},
) {
    // pid -> priority it had before we raised it.
    const raised = new Map();
    let scanTimer = null;
    let target = null;
    let currentIncludeGpu = false;

    function pruneDeadPids(live) {
        for (const pid of [...raised.keys()]) {
            if (!live.has(pid)) raised.delete(pid);
        }
    }

    function applyPriorities(webContents, { includeGpu = false } = {}) {
        const metrics = app.getAppMetrics();
        const live = liveProcessPids(metrics, webContents);
        pruneDeadPids(live);

        const desired = collectPidsFromMetrics(metrics, webContents, {
            includeGpu,
        });

        // Lower processes that were previously raised but are no longer
        // desired (e.g. GPU process when hardware encoding turns off).
        for (const [pid, before] of [...raised.entries()]) {
            if (desired.has(pid)) continue;
            raised.delete(pid);
            try {
                setPriority(pid, before);
            } catch {
                /* process gone */
            }
        }

        for (const pid of desired) {
            if (raised.has(pid)) continue;
            try {
                const before = getPriority(pid);
                if (before <= RAISED) continue; // already at least as high
                setPriority(pid, RAISED);
                raised.set(pid, before);
            } catch (err) {
                /* process gone or no permission */
            }
        }
    }

    function startScanning() {
        // Kept for API compatibility; on Windows there are no threads to scan.
    }

    function restore() {
        clearInterval(scanTimer);
        scanTimer = null;
        let live = null;
        try {
            live = liveProcessPids(app.getAppMetrics(), target);
        } catch {
            /* app shutting down: try restoring everything */
        }
        target = null;
        currentIncludeGpu = false;
        if (live) pruneDeadPids(live);
        for (const [pid, before] of raised) {
            try {
                setPriority(pid, before);
            } catch {
                /* process gone */
            }
        }
        raised.clear();
    }

    return {
        set(active, webContents, { includeGpu = false } = {}) {
            if (active) {
                currentIncludeGpu = !!includeGpu;
                target = webContents;
                applyPriorities(webContents, {
                    includeGpu: currentIncludeGpu,
                });
                startScanning();
            } else {
                restore();
            }
        },
        restore,
        // Exposed for unit tests.
        _raised: raised,
    };
}

module.exports = { createCallPriority, callProcessPids };
