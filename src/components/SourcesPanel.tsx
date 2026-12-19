import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { newIssue, repoFile } from "@/lib/site";

export type Source = {
  dataset: string;
  publisher: string;
  licence: string;
  citation: string;
  url: string;
  version?: string;
  period?: string;
};

type Props = {
  locale: Locale;
  t: Messages["indicator"];
  sources: Source[];
  method: string;
  pipeline: string;
  command: string;
  downloads: { label: string; href: string }[];
  retrieved?: string;
};

/** Everything a reader needs to check a number: where it came from and how to rebuild it. */
export function SourcesPanel({ locale, t, sources, method, pipeline, command, downloads, retrieved }: Props) {
  return (
    <section aria-labelledby="sources-title" className="mt-12 rounded-2xl bg-surface p-5 shadow-[0_0_0_1px_var(--color-line)] sm:p-7">
      <h2 id="sources-title" className="font-display text-2xl leading-tight font-medium">
        {t.sources}
      </h2>

      {sources.map((source) => (
        <dl key={source.dataset} className="mt-5 grid gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.95rem] sm:grid-cols-[9rem_1fr]">
          <Row term={t.dataset}>
            <a href={source.url} className="font-medium text-lake underline underline-offset-4">
              {source.dataset}
            </a>
          </Row>
          <Row term={t.publisher}>{source.publisher}</Row>
          {source.version && <Row term={t.version}>{source.version}</Row>}
          {source.period && <Row term={t.period}>{source.period}</Row>}
          <Row term={t.licence}>{source.licence}</Row>
          <Row term={t.cite}>
            <span dir="ltr" className="block text-start text-muted">
              {source.citation}
            </span>
          </Row>
        </dl>
      ))}

      <dl className="mt-5 grid gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.95rem] sm:grid-cols-[9rem_1fr]">
        <Row term={t.method}>{method}</Row>
        <Row term={t.reproduce}>
          <p>{t.reproduceText}</p>
          <code dir="ltr" className="mt-2 block overflow-x-auto rounded-lg bg-paper px-3 py-2 text-start text-[0.85rem]">
            {command}
          </code>
          <a href={repoFile(pipeline)} dir="ltr" className="mt-2 inline-block text-lake underline underline-offset-4">
            {pipeline}
          </a>
        </Row>
        {retrieved && (
          <Row term={t.lastBuilt}>
            <span dir="ltr">{retrieved}</span>
          </Row>
        )}
        <Row term={t.download}>
          <ul className="flex flex-wrap gap-2">
            {downloads.map((file) => (
              <li key={file.href}>
                <a
                  href={file.href}
                  download
                  className="inline-flex min-h-10 items-center rounded-full border border-lake/40 px-4 text-sm font-medium text-lake hover:bg-lake/5"
                >
                  {file.label}
                </a>
              </li>
            ))}
          </ul>
        </Row>
      </dl>

      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.95rem]">
        <Link href={`/${locale}/methodology/`} className="text-lake underline underline-offset-4">
          {t.fullMethod}
        </Link>
        <a href={newIssue("data-correction.yml")} className="text-lake underline underline-offset-4">
          {t.reportError}
        </a>
      </p>
    </section>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted">{term}</dt>
      <dd className="mb-2 min-w-0 sm:mb-0">{children}</dd>
    </>
  );
}
