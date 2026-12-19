import { LanguageRedirect } from "@/components/LanguageRedirect";
import { localeInfo, locales } from "@/i18n/config";

/**
 * "/" has no content of its own. It sends the reader to /en/ or /ur/ based on
 * their browser language. Without JavaScript they get plain links instead.
 */
export default function RootPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-8">
      <LanguageRedirect />
      <div className="text-center">
        <p className="font-display text-5xl">Vadi</p>
        <ul className="mt-6 flex justify-center gap-6 text-lg">
          {locales.map((locale) => (
            <li key={locale}>
              <a className="text-lake underline underline-offset-4" href={`/${locale}/`} lang={locale}>
                {localeInfo[locale].name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
