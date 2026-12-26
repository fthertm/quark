// Per-account localStorage keys: `${base}:${userId}`. Pre-multi-account
// builds wrote the bare base key; that legacy adoption is gone. A null
// userId means "no account", so it reads/writes nothing: it must never
// fall back to the shared bare key, or one account could read another
// account's leftover value on a shared device. All storage access is
// try/catch-tolerant (private mode, quota).

export function scopedKey(base: string, userId: string | null): string {
    return userId ? `${base}:${userId}` : base;
}

export function readScoped(base: string, userId: string | null): string | null {
    if (!userId) return null;
    try {
        return localStorage.getItem(scopedKey(base, userId));
    } catch {
        return null;
    }
}

export function writeScoped(
    base: string,
    userId: string | null,
    value: string,
): void {
    if (!userId) return;
    try {
        localStorage.setItem(scopedKey(base, userId), value);
    } catch {
        // ignore (private mode / storage full)
    }
}

export function removeScoped(base: string, userId: string | null): void {
    if (!userId) return;
    try {
        localStorage.removeItem(scopedKey(base, userId));
    } catch {
        // ignore
    }
}
