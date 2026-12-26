# Quark

Private Discord-like Matrix client for our friend group. Web/PWA, Windows
(Electron) and Android (Capacitor). Fork of
[az4521/zam](https://github.com/az4521/zam), currently v0.2.0 on upstream
v1.69.11. UI in English and Turkish.

- Web app (installable PWA): https://quark.fatihertem.com/
- Windows and Android downloads: https://github.com/fthertm/quark/releases

## Develop

```bash
git clone https://github.com/fthertm/quark.git
cd quark
npm i
npm run dev        # :5173
npm run check      # svelte-check
npm run test       # vitest, run once
npm run build      # static output in build/
npm run format     # prettier
```

Hosting, push and `config.json` keys: see [OPS.md](OPS.md). Working on the code
or syncing upstream: see [AGENTS.md](AGENTS.md).
