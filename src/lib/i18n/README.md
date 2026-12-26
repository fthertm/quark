# Translations

Every user-facing string lives in [`en.ts`](./en.ts) and is used through
`t("area.key", params)` from `$lib/i18n`. Components and modules never hardcode
text.

The only other language is Turkish ([`locales/tr.ts`](./locales/tr.ts)). Its
catalogue is partial and falls back to English for anything missing.

## Adding or changing a string

1. Add the key to `en.ts`.
2. Add the Turkish translation to `locales/tr.ts` in the same change.
3. Run `npm run i18n:missing` (`npm run i18n:missing -- tr` for one language) to
   check gaps, and `npm test` to check keys, placeholders and plural branches.

Do not add old locales back; only English and Turkish ship.

## Message syntax

- `{name}`: a placeholder. Keep the name; move it wherever the grammar needs.
- `{count, plural, one {# file} other {# files}}`: ICU plural. Use the branches
  Turkish needs (`one`, `other`, etc.); `other` is required.
- Keep product names (Quark, Matrix), protocol tokens (`@room`, `/me`,
  `m.room.message`) and date-fns patterns (`yyyy-MM-dd`) as they are.
- No em dashes (the build rejects them in UI strings); use a hyphen.

## Dates

Turkish uses date-fns' own `tr` locale, passed from `locales/tr.ts` as
`dateLocale`. English uses date-fns' default. Word order of dates is itself a
message: `timeFormat.separatorDatePattern` and `timeFormat.monthDayPattern`.
