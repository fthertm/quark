// Whether the computer's current connection is metered (a phone hotspot, a
// mobile modem, or a network the user marked as metered), so a background
// update check can hold back the download. Chromium only reports this on
// Android and ChromeOS, so the system is asked:
//
//   Windows: the connection cost Windows itself uses to hold back updates.
//
// Anything that fails or takes too long counts as unmetered too: not knowing
// must not stop updates.

const { execFile } = require("child_process");

const TIMEOUT_MS = 5000;

const WINDOWS_COST_COMMAND =
    "[Windows.Networking.Connectivity.NetworkInformation,Windows.Networking.Connectivity,ContentType=WindowsRuntime]" +
    "::GetInternetConnectionProfile().GetConnectionCost().NetworkCostType.ToString()";

/** Windows NetworkCostType: Unknown, Unrestricted, Fixed or Variable. */
function parseWindowsCost(out) {
    return /^\s*(Fixed|Variable)\s*$/i.test(out);
}

function run(file, args) {
    return new Promise((resolve, reject) => {
        execFile(
            file,
            args,
            { windowsHide: true, timeout: TIMEOUT_MS },
            (err, stdout) => (err ? reject(err) : resolve(String(stdout))),
        );
    });
}

/**
 * @param {{ platform?: string, run?: typeof run }} [deps]
 * @returns {Promise<boolean>} never rejects
 */
async function isMeteredNetwork({
    platform = process.platform,
    run: exec = run,
} = {}) {
    try {
        if (platform === "win32")
            return parseWindowsCost(
                await exec("powershell.exe", [
                    "-NoProfile",
                    "-NonInteractive",
                    "-Command",
                    WINDOWS_COST_COMMAND,
                ]),
            );
    } catch {
        // Not knowing must not stop updates.
    }
    return false;
}

module.exports = {
    isMeteredNetwork,
    parseWindowsCost,
};
