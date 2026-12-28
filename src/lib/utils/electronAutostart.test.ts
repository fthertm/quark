import { describe, it, expect, vi, afterEach } from "vitest";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { createRequire } from "module";
import { mkdtempSync, readFileSync, rmSync } from "fs";
import { tmpdir } from "os";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const require = createRequire(import.meta.url);

const { createAutostart, quoteExecArg } = require(
    join(__dirname, "../../../electron/autostart.cjs"),
);

const dirs: string[] = [];
function tempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), "quark-autostart-"));
    dirs.push(dir);
    return dir;
}
afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true });
});

function fakeApp(extra: Record<string, unknown> = {}) {
    const userData = tempDir();
    return {
        isPackaged: true,
        getPath: (name: string) =>
            name === "userData" ? userData : "/opt/Quark/quark",
        ...extra,
    };
}

describe("quoteExecArg", () => {
    it("quotes for the Exec field and then as a desktop entry string", () => {
        expect(quoteExecArg("/home/me/Apps/Quark 1.0.AppImage")).toBe(
            '"/home/me/Apps/Quark 1.0.AppImage"',
        );
        expect(quoteExecArg('/a"b')).toBe('"/a\\\\"b"');
        expect(quoteExecArg("/a$b")).toBe('"/a\\\\$b"');
        expect(quoteExecArg("/100%")).toBe('"/100%%"');
    });
});

describe("autostart", () => {
    it("is not offered in an unpacked build", async () => {
        const setLoginItemSettings = vi.fn();
        const autostart = createAutostart({
            app: fakeApp({ isPackaged: false, setLoginItemSettings }),
        });
        expect(autostart.info()).toEqual({
            available: false,
            enabled: false,
            startMinimized: false,
        });
        await autostart.set(true);
        expect(setLoginItemSettings).not.toHaveBeenCalled();
    });

    it("registers the portable .exe, not the temporary one, on Windows", async () => {
        const setLoginItemSettings = vi.fn();
        const autostart = createAutostart({
            app: fakeApp({
                setLoginItemSettings,
                getLoginItemSettings: () => ({
                    openAtLogin: true,
                    executableWillLaunchAtLogin: false,
                }),
            }),
            platform: "win32",
            env: { PORTABLE_EXECUTABLE_FILE: "D:\\Quark-Portable.exe" },
        });
        const info = await autostart.set(true);
        expect(setLoginItemSettings).toHaveBeenCalledWith({
            path: "D:\\Quark-Portable.exe",
            name: "Quark",
            args: ["--autostart"],
            openAtLogin: true,
        });
        // Registered, but switched off in Task Manager.
        expect(info.enabled).toBe(false);
    });

    describe("start minimised", () => {
        function windows(entries: Record<string, boolean> = {}) {
            const setLoginItemSettings = vi.fn();
            const app = fakeApp({
                setLoginItemSettings,
                getLoginItemSettings: (t: { args?: string[] }) => {
                    const on = !!entries[t.args ? "flag" : "legacy"];
                    return { openAtLogin: on, executableWillLaunchAtLogin: on };
                },
            });
            const make = () => createAutostart({ app, platform: "win32" });
            return { make, setLoginItemSettings };
        }

        it("keeps only a login launch in the tray, and only when on", () => {
            const { make } = windows({ flag: true });
            const autostart = make();
            expect(autostart.startHidden(["quark.exe", "--autostart"])).toBe(
                false,
            );
            expect(autostart.setStartMinimized(true).startMinimized).toBe(true);
            expect(make().startHidden(["quark.exe", "--autostart"])).toBe(true);
            expect(make().startHidden(["quark.exe"])).toBe(false);
        });

        it("re-registers a login entry from before the flag", () => {
            const { make, setLoginItemSettings } = windows({ legacy: true });
            make().refresh();
            expect(setLoginItemSettings).toHaveBeenCalledWith(
                expect.objectContaining({
                    args: ["--autostart"],
                    openAtLogin: true,
                }),
            );
        });

        it("leaves a current or absent login entry alone", () => {
            for (const entries of [{ flag: true }, {}] as Record<
                string,
                boolean
            >[]) {
                const { make, setLoginItemSettings } = windows(entries);
                make().refresh();
                expect(setLoginItemSettings).not.toHaveBeenCalled();
            }
        });
    });
});
