// Settings > General > Desktop: run Quark when the user logs in.
//
// Only packaged builds offer it: an unpackaged run would register a bare
// Electron binary that has no app to open.

const fs = require("fs");
const path = require("path");

const APP_ID = "com.fatihertem.quark";
const LOGIN_ITEM_NAME = "Quark";
const AUTOSTART_FLAG = "--autostart";
const PREFS_FILE = "startup.json";

/** A desktop entry's Exec argument: quoted for the Exec field, then escaped
 *  again as a desktop entry string, as the spec has it. */
function quoteExecArg(arg) {
    const quoted = arg.replace(/["`$\\]/g, "\\$&");
    return `"${quoted.replace(/\\/g, "\\\\").replace(/%/g, "%%")}"`;
}

function loginItemBackend({ app, env, platform }) {
    const target = {
        // A portable build runs from a temporary folder; this is its .exe.
        path: env.PORTABLE_EXECUTABLE_FILE || app.getPath("exe"),
        name: LOGIN_ITEM_NAME,
        // Windows only; macOS reports a login launch itself.
        ...(platform === "win32" ? { args: [AUTOSTART_FLAG] } : {}),
    };
    // Windows matches the Run entry on path and arguments; an entry from
    // before AUTOSTART_FLAG has none.
    const { args: _args, ...legacy } = target;
    const enabledFor = (t) => {
        const item = app.getLoginItemSettings(t);
        // Task Manager can switch off an entry that is still registered.
        return platform === "win32"
            ? item.executableWillLaunchAtLogin
            : item.openAtLogin;
    };
    return {
        isEnabled() {
            return enabledFor(target);
        },
        set(enabled) {
            app.setLoginItemSettings({ ...target, openAtLogin: enabled });
        },
        // Entries registered before AUTOSTART_FLAG existed start without it:
        // registered again (same name, so the same Run value) with it.
        refresh() {
            if (platform !== "win32") return;
            if (!enabledFor(target) && enabledFor(legacy)) this.set(true);
        },
        launchedAtLogin(argv) {
            return argv.includes(AUTOSTART_FLAG);
        },
    };
}

/**
 * @param {object} deps
 * @param {import("electron").App} deps.app
 * @param {NodeJS.ProcessEnv} [deps.env]
 * @param {NodeJS.Platform} [deps.platform]
 */
function createAutostart({
    app,
    env = process.env,
    platform = process.platform,
}) {
    let backend = null;
    if (app.isPackaged) backend = loginItemBackend({ app, env, platform });
    const prefsPath = () => path.join(app.getPath("userData"), PREFS_FILE);
    const startMinimized = () => {
        try {
            return !!JSON.parse(fs.readFileSync(prefsPath(), "utf8"))
                .startMinimized;
        } catch {
            return false;
        }
    };
    const info = () => ({
        available: !!backend,
        enabled: !!backend?.isEnabled(),
        startMinimized: startMinimized(),
    });
    return {
        info,
        async set(enabled) {
            await backend?.set(!!enabled);
            return info();
        },
        setStartMinimized(on) {
            fs.writeFileSync(
                prefsPath(),
                JSON.stringify({ startMinimized: !!on }),
            );
            return info();
        },
        /** This launch came from the login entry and should stay in the tray. */
        startHidden(argv = process.argv) {
            if (!backend || !startMinimized()) return false;
            return backend.launchedAtLogin
                ? backend.launchedAtLogin(argv)
                : argv.includes(AUTOSTART_FLAG);
        },
        refresh() {
            try {
                backend?.refresh();
            } catch (err) {
                console.error("autostart refresh failed:", err);
            }
        },
    };
}

module.exports = { createAutostart, quoteExecArg, AUTOSTART_FLAG };
