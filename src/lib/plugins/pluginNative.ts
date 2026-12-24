/**
 * quark.native: native-code bridge for plugins. The remote plugin repo feature
 * was removed, so no plugin ships native code anymore. These stubs keep the
 * host API shape intact while always reporting native as unavailable.
 */

import type { Manifest } from "./manifest";
import type { PluginFileSource } from "./pluginAssets";

export function nativeAvailable(): boolean {
    return false;
}

export async function connectNative(): Promise<never> {
    throw new Error("this plugin has no native code for this device");
}

export function removePluginNative(): void {
    /* no-op: no native plugins are installed */
}
