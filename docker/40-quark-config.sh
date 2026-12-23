#!/bin/sh
# Writes /usr/share/nginx/html/config.json from QUARK_* environment variables,
# unless a config.json was mounted (or QUARK_CONFIG_JSON holds the whole file).
# Unset variables are left out, so the app keeps its built-in default.
set -eu

target=/usr/share/nginx/html/config.json

if [ -n "${QUARK_CONFIG_JSON:-}" ]; then
    printf '%s\n' "$QUARK_CONFIG_JSON" > "$target"
    echo "quark: wrote config.json from QUARK_CONFIG_JSON"
    exit 0
fi

# A mounted file wins over the environment. (`test -w` cannot see a
# read-only mount, so look the path up in the mount table.)
if grep -q " $target " /proc/mounts 2>/dev/null; then
    echo "quark: using the mounted config.json"
    exit 0
fi

# JSON string escaping for the characters a URL or key could carry.
json_string() {
    printf '"%s"' "$(printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g')"
}

json_bool() {
    case "$(printf '%s' "$1" | tr 'A-Z' 'a-z')" in
        1 | true | yes | on) printf 'true' ;;
        *) printf 'false' ;;
    esac
}

entries=""
add() {
    if [ -n "$entries" ]; then entries="$entries,
"; fi
    entries="$entries    \"$1\": $2"
}

[ -n "${QUARK_DEFAULT_HOMESERVER:-}" ] && add default_homeserver "$(json_string "$QUARK_DEFAULT_HOMESERVER")"
[ -n "${QUARK_DISABLE_CUSTOM_HOMESERVER:-}" ] && add disable_custom_homeserver "$(json_bool "$QUARK_DISABLE_CUSTOM_HOMESERVER")"
[ -n "${QUARK_PUSH_GATEWAY_URL:-}" ] && add push_gateway_url "$(json_string "$QUARK_PUSH_GATEWAY_URL")"
# Set but empty turns web push off.
[ -n "${QUARK_WEBPUSH_VAPID_PUBLIC_KEY+x}" ] && add webpush_vapid_public_key "$(json_string "$QUARK_WEBPUSH_VAPID_PUBLIC_KEY")"
[ -n "${QUARK_WEBPUSH_APP_ID:-}" ] && add webpush_app_id "$(json_string "$QUARK_WEBPUSH_APP_ID")"
[ -n "${QUARK_UPDATE_CHECK:-}" ] && add update_check "$(json_bool "$QUARK_UPDATE_CHECK")"
[ -n "${QUARK_KLIPY_API_KEY:-}" ] && add klipy_api_key "$(json_string "$QUARK_KLIPY_API_KEY")"
[ -n "${QUARK_TELEGRAM_PROXY_URL:-}" ] && add telegram_proxy_url "$(json_string "$QUARK_TELEGRAM_PROXY_URL")"
[ -n "${QUARK_DISCORD_REFRESH_URL:-}" ] && add discord_refresh_url "$(json_string "$QUARK_DISCORD_REFRESH_URL")"
[ -n "${QUARK_SERVICE_KEY:-}" ] && add service_key "$(json_string "$QUARK_SERVICE_KEY")"
# Already JSON: an object of appearance defaults.
[ -n "${QUARK_APPEARANCE:-}" ] && add appearance "$QUARK_APPEARANCE"
# Already JSON: an array of links.
[ -n "${QUARK_HOME_LINKS:-}" ] && add home_links "$QUARK_HOME_LINKS"

if [ -n "$entries" ]; then
    printf '{\n%s\n}\n' "$entries" > "$target"
else
    printf '{}\n' > "$target"
fi
echo "quark: wrote config.json from the environment"
