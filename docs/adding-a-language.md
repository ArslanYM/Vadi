# How to improve a translation or add a language

## Improve Urdu

Edit `src/i18n/messages/ur.ts`. Keep the `{curly}` placeholders exactly as they are: numbers are
inserted there. Run `npm run dev` and read your change at <http://localhost:3000/ur/>.

The current Urdu was drafted by volunteers and still needs review by a native speaker, especially
the technical terms (tree cover, moraine, Little Ice Age).

## Add a language (for example Kashmiri, `ks`)

1. Add the code to `locales` and `localeInfo` in `src/i18n/config.ts` (set `dir: "rtl"` for
   Perso-Arabic script).
2. Copy `src/i18n/messages/en.ts` to `ks.ts`, change the first lines to match `ur.ts`, translate.
3. Register it in `src/i18n/messages/index.ts`.
4. If the script needs a font, add it in `src/app/[locale]/layout.tsx` and `src/app/globals.css`.

TypeScript reports any missing or extra key when you run `npm run typecheck`.
