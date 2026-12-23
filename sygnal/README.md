# Quark Relay Pushkin for Sygnal

`QuarkRelayPushkin` is a custom Sygnal pushkin that delivers Matrix push notifications via third-party webhooks such as [Bark](https://github.com/Finb/Bark) (`bark.fatihertem.com`, `api.day.app`) or [ntfy](https://ntfy.sh) (`ntfy.sh`).

## Features

- **Pure Python Standard Library Core**: Core functions (`validate_relay_url`, `build_deep_link`, `summarize_notification`, `build_bark_request`, `build_ntfy_request`) have zero external dependencies and run cleanly under any Python 3 environment (great for isolated unit testing without full Sygnal/Twisted stacks).
- **Robust SSRF Protection**: Validates URLs against scheme (`https`), credentials presence, restricted hostname suffixes (`.localhost`, `.local`, `.internal`), IP address literals (loopback, private, link-local, multicast, reserved, unspecified), and optional DNS rebinding resolution check (`resolve_dns=True`).
- **Deep Linking**: Generates deep links (`com.fatihertem.quark://open?...`) with query parameters (`room`, `event`, `tag`, `call=1`).
- **Notification Summarization**: Handles encrypted messages, plain messages, room invitations, incoming calls, and badge/unread clears.
- **Bark & ntfy Support**: Formats payloads specifically for Bark (with time-sensitive call support and badge clears) and ntfy (with priority, title, icons, and bearer tokens).

---

## Configuration (`sygnal.yaml`)

Mount `quark_relay_pushkin.py` onto Sygnal's `PYTHONPATH` and add the two apps under `apps:` in your `sygnal.yaml`:

```yaml
apps:
    com.fatihertem.quark.ios.bark:
        type: quark_relay_pushkin.QuarkRelayPushkin
        relay_type: bark
        allow_arbitrary_hosts: false
        allowed_hosts:
            - bark.fatihertem.com
            - api.day.app
        timeout_seconds: 10.0

    com.fatihertem.quark.ios.ntfy:
        type: quark_relay_pushkin.QuarkRelayPushkin
        relay_type: ntfy
        allow_arbitrary_hosts: false
        allowed_hosts:
            - ntfy.sh
        timeout_seconds: 10.0
```

---

## Docker Compose Setup (`bark-server` + Sygnal)

```yaml
services:
    bark:
        image: finab/bark-server:latest
        container_name: bark-server
        restart: unless-stopped
        ports:
            - "127.0.0.1:8080:8080"
        volumes:
            - bark-data:/data

    sygnal:
        image: matrixdotorg/sygnal:latest
        container_name: sygnal
        restart: unless-stopped
        environment:
            PYTHONPATH: /opt/quark_pushkins
        volumes:
            - ./sygnal.yaml:/sygnal.yaml
            - ./quark_relay_pushkin.py:/opt/quark_pushkins/quark_relay_pushkin.py:ro
        ports:
            - "5267:5267"
        depends_on:
            - bark

volumes:
    bark-data:
```
