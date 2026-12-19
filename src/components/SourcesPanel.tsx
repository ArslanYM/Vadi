import Link from "next/link";
import { asset, newIssue, repoFile } from "@/lib/site";

export type Source = {
  dataset: string;
  url: string;
  publisher: string;
  licence: string;
  citation: string;
  version?: string;
  period?: string;
};

type Props = {
  sources: Source[];
  method: string;
  pipeline: string;
  command: string;
  downloads: { label: string; file: string }[];
  retrieved?: string;
};

/** Everything a reader needs to check a number: where it came from and how to rebuild it. */
export function SourcesPanel({ sources, method, pipeline, command, downloads, retrieved }: Props) {
  return (
    <section aria-labelledby="sources-title" className="mt-12 rounded-3xl bg-surface p-5 shadow-card sm:p-7">
      <h2 id="sources-title" className="font-display text-[2rem] leading-tight">
        Sources and method
      </h2>

      {sources.map((source) => (
        <dl key={source.dataset} className="mt-5 grid gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.95rem] sm:grid-cols-[9rem_1fr]">
          <Row term="Dataset">
            <a href={source.url} className="font-medium text-lake underline underline-offset-4">
              {source.dataset}
            </a>
          </Row>
          <Row term="Published by">{source.publisher}</Row>
          {source.version && <Row term="Version">{source.version}</Row>}
          {source.period && <Row term="Period covered">{source.period}</Row>}
          <Row term="Licence">{source.licence}</Row>
          <Row term="Cite as">
            <span className="text-muted">{source.citation}</span>
          </Row>
        </dl>
      ))}

      <dl className="mt-5 grid gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.95rem] sm:grid-cols-[9rem_1fr]">
        <Row term="Method">{method}</Row>
        <Row term="Reproduce it">
          <p>Run this script to rebuild every number on this page:</p>
          <code className="mt-2 block overflow-x-auto rounded-lg bg-paper px-3 py-2 text-[0.85rem]">{command}</code>
          <a href={repoFile(pipeline)} className="mt-2 inline-block text-lake underline underline-offset-4">
            {pipeline}
          </a>
        </Row>
        {retrieved && <Row term="Data retrieved">{retrieved}</Row>}
        <Row term="Download">
          <ul className="flex flex-wrap gap-2">
            {downloads.map((file) => (
              <li key={file.file}>
                <a
                  href={asset(`/data/${file.file}`)}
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
        <Link href="/methodology/" className="text-lake underline underline-offset-4">
          Read the full methodology
        </Link>
        <a href={newIssue("data-correction.yml")} className="text-lake underline underline-offset-4">
          Report an error in this data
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
