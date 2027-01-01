// Vitest setup: polyfills and Node crypto for jsdom environment
import { webcrypto } from "node:crypto";

// Replace jsdom's incomplete crypto.subtle with Node's webcrypto
Object.defineProperty(globalThis, "crypto", {
    value: webcrypto,
    configurable: true,
    writable: true,
});

// Import polyfills so Promise.withResolvers etc. are available in tests
import "./src/lib/polyfills";
