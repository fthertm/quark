package com.fatihertem.quark;

/**
 * Public half (ECDSA P-256, base64 SPKI DER) of the key that signs web bundles
 * (scripts/build-bundle.mjs). A bundle whose manifest does not verify against
 * this is never downloaded. The desktop app keeps the same key in
 * electron/bundleKey.cjs, and a test keeps the two equal. Make a new pair with
 * scripts/gen-bundle-key.mjs.
 */
final class WebBundleKey {
    static final String PUBLIC_KEY =
        "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEyM+PkZuD+n8/mHDVY4+ojWOgWkcpISvu5mVMOrBOdAMKHmHhnmmxEomWUyplTids8JhnAI8Kv2+579x3cTW9iQ==";

    private WebBundleKey() {}
}
