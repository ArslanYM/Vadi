import type { Metadata } from "next";
import { Article, Paragraphs, Section } from "@/components/Article";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { site } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getMessages(((await params) as { locale: Locale }).locale).about;
  return { title: t.title, description: t.lead };
}

export default async function AboutPage({ params }: Props) {
  const t = getMessages(((await params) as { locale: Locale }).locale).about;
  return (
    <Article title={t.title} lead={t.lead}>
      {t.sections.map((section) => (
        <Section key={section.heading} heading={section.heading}>
          <Paragraphs items={section.body} />
        </Section>
      ))}
      {t.urduNote && <p className="mt-10 rounded-xl border border-line bg-surface p-4 text-sm text-muted">{t.urduNote}</p>}
      <p className="mt-10">
        <a
          href={`${site.repo}/blob/main/CONTRIBUTING.md`}
          className="inline-flex min-h-11 items-center rounded-full bg-lake px-5 font-medium text-white hover:bg-lake-deep"
        >
          {t.contribute}
        </a>
      </p>
    </Article>
  );
}
