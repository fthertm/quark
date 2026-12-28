// D-Bus helpers shared between mediaSession.cjs and meteredNetwork.cjs.
// Plain Node over a pure-JS D-Bus client (no native module).

const net = require("net");
const crypto = require("crypto");

const token = () => `quark_${crypto.randomBytes(6).toString("hex")}`;

/** a{sv} for dbus-native: [[key, [signature, value]], ...]. */
function vardict(obj) {
    return Object.entries(obj).map(([k, [sig, v]]) => [k, [sig, v]]);
}

/** Read an a{sv} dbus-native unmarshalled: variants come back as
 *  [signatureTree, [value]]. */
function readVardict(entries) {
    const out = {};
    for (const [k, v] of entries || []) out[k] = Array.isArray(v) ? v[1][0] : v;
    return out;
}

/** A stream to the session bus. dbus-native's own parser can't reach
 *  abstract sockets without a native module; Node can on Linux. */
function connectStream(address) {
    let lastErr = new Error("no session bus address");
    for (const addr of (address || "").split(";")) {
        const colon = addr.indexOf(":");
        if (colon === -1) continue;
        const family = addr.slice(0, colon);
        const params = Object.fromEntries(
            addr
                .slice(colon + 1)
                .split(",")
                .map((kv) => {
                    const eq = kv.indexOf("=");
                    return [
                        kv.slice(0, eq),
                        decodeURIComponent(kv.slice(eq + 1)),
                    ];
                }),
        );
        try {
            if (family === "unix" && params.path)
                return net.createConnection(params.path);
            if (family === "unix" && params.abstract)
                return net.createConnection(`\0${params.abstract}`);
            if (family === "tcp" && params.port)
                return net.createConnection(
                    Number(params.port),
                    params.host || "localhost",
                );
        } catch (err) {
            lastErr = err;
        }
    }
    throw lastErr;
}

module.exports = { connectStream, readVardict, vardict, token };
