# What leaves the device

Every host Quark can contact, and what that host learns. A change that adds a
new endpoint adds a row here.

| Host                                          | When                                      | What it learns                                                                                                                                                                    |
| --------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Your homeserver                               | Always, while signed in                   | Everything a Matrix server learns: account, device, room ids, membership, event times, encrypted event sizes, IP address. Message text only in unencrypted rooms.                 |
| Your push gateway (Sygnal)                    | Android and web push, if set up           | Device push target, event and room ids, sender. Never message text (`event_id_only`). No gateway is configured by default.                                                        |
| LiveKit SFU and its JWT service               | Joining a voice or video call             | Your account id, the room id, your IP address, call metadata. Discovered from the call itself or the homeserver's `.well-known`.                                                  |
| Your UnifiedPush distributor (e.g. `ntfy.sh`) | Android push without Google services      | A device registration id, and the notification payload the gateway sends: event and room ids, sender. Never message text. Self-host the distributor to keep it off a public host. |
| Apple Push Notification service               | iOS app push                              | Your device token and the notification payload, through Apple; event and room ids and sender, never message text.                                                                 |
| `klipy.com`, `static*.klipy.com`              | Opening the GIF picker, sending a GIF     | Your search terms, your IP address, the GIF you pick. Same key as the public web app unless you set your own.                                                                     |
| `github.com` (release API, commit API)        | Update check, plugin and theme install    | Your IP address, the release and repository you ask about. No account data. Turn the check off with `update_check: false`.                                                        |
| `matrix.to`                                   | Clicking a user or room permalink         | Nothing from the app: the link opens in the system browser.                                                                                                                       |
| The site behind a link preview                | Pasting a link                            | A request from your device with a bot-style user agent: your IP address, and the URL. Fetched by the device, not by a server. Private and link-local targets are refused.         |
| `pbs.twimg.com`, `video.twimg.com`            | Playing a video inside an X/Twitter embed | Your IP address. The media is loaded by the embed, not proxied.                                                                                                                   |
| Your own machine (Discord, Steam)             | Rich presence is on                       | Local socket only. Nothing leaves the device.                                                                                                                                     |

## Never sent

- Your access token, except to your own homeserver.
- Message text, except to your homeserver (and to the room's other members, as
  the protocol requires).
- Any analytics, crash report, or usage event. The client has no telemetry.
