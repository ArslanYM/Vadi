import type { Metadata } from "next";
import { Article, Paragraphs, Section } from "@/components/Article";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { newIssue, repoFile } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getMessages(((await params) as { locale: Locale }).locale).corrections;
  return { title: t.title, description: t.lead };
}

export default async function CorrectionsPage({ params }: Props) {
  const t = getMessages(((await params) as { locale: Locale }).locale).corrections;
  return (
    <Article title={t.title} lead={t.lead}>
      {t.sections.map((section) => (
        <Section key={section.heading} heading={section.heading}>
          <Paragraphs items={section.body} />
        </Section>
      ))}
      <ul className="mt-10 flex flex-wrap gap-3">
        <li>
          <a
            href={newIssue("data-correction.yml")}
            className="inline-flex min-h-11 items-center rounded-full bg-lake px-5 font-medium text-white hover:bg-lake-deep"
          >
            {t.reportButton}
          </a>
        </li>
        <li>
          <a
            href={newIssue("question.yml")}
            className="inline-flex min-h-11 items-center rounded-full border border-lake/40 px-5 font-medium text-lake hover:bg-lake/5"
          >
            {t.contactButton}
          </a>
        </li>
        <li>
          <a
            href={repoFile("docs/corrections-log.md")}
            className="inline-flex min-h-11 items-center px-2 text-lake underline underline-offset-4"
          >
            {t.logLink}
          </a>
        </li>
      </ul>
    </Article>
  );
}
