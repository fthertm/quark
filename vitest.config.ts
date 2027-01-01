import { defineConfig } from "vitest/config";
import { svelte, vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { resolve } from "node:path";

export default defineConfig({
    // The Svelte plugin lets tests import `.svelte.ts` rune modules (stores)
    // and compile `$state`/`$derived`; without it, runes are undefined at
    // runtime and any store import throws.
    plugins: [svelte({ preprocess: vitePreprocess() })],
    test: {
        environment: "jsdom",
        include: ["src/**/*.{test,spec}.{js,ts}"],
        setupFiles: ["./vitest.setup.ts"],
    },
    resolve: {
        // Runes modules pull in svelte's client runtime; the browser condition
        // resolves it the same way the app build does.
        conditions: ["browser"],
        alias: {
            $lib: resolve(import.meta.dirname, "./src/lib"),
        },
    },
});
