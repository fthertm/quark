import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
    appId: "com.fatihertem.quark",
    appName: "Quark",
    webDir: "build",
    android: {
        buildOptions: {
            keystorePath: undefined,
        },
    },
    plugins: {
        PushNotifications: {
            presentationOptions: ["badge", "sound", "alert"],
        },
    },
};

export default config;
