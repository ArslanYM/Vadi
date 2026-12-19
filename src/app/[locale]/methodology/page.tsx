import type { Metadata } from "next";
import { Article, Paragraphs, Section } from "@/components/Article";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getMessages(((await params) as { locale: Locale }).locale).methodology;
  return { title: t.title, description: t.lead };
}

export default async function MethodologyPage({ params }: Props) {
  const t = getMessages(((await params) as { locale: Locale }).locale).methodology;
  const [rules, ...rest] = t.sections;
  return (
    <Article title={t.title} lead={t.lead}>
      <Section heading={rules.heading}>
        {/* The four rules are a list, not a narrative, so they are set as one. */}
        <ul className="space-y-3">
          {rules.body.map((rule) => (
            <li key={rule} className="border-s-[3px] border-lake ps-4">
              {rule}
            </li>
          ))}
        </ul>
      </Section>
      {rest.map((section) => (
        <Section key={section.heading} heading={section.heading}>
          <Paragraphs items={section.body} />
        </Section>
      ))}
    </Article>
  );
}
