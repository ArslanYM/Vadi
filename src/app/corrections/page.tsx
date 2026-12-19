import type { Metadata } from "next";
import { Article, Section } from "@/components/Article";
import { newIssue, repoFile } from "@/lib/site";

export const metadata: Metadata = {
  title: "Corrections",
  description: "If something on Vadi is wrong, we want to fix it in the open.",
};

export default function CorrectionsPage() {
  return (
    <Article kicker="Trust" title="Corrections" lead="If something here is wrong, we want to fix it in the open.">
      <Section heading="Report an error">
        <p>
          Open a data correction on GitHub. Say which number or map feature is wrong, what you believe is right, and
          link the evidence. You do not need to know how to code.
        </p>
      </Section>
      <Section heading="What happens next">
        <p>
          A volunteer maintainer checks the report against the source. If the error is ours, we fix the script, rebuild
          the data and note the change in the corrections log. If the error is in the source dataset, we add a note on
          the page and tell the data provider.
        </p>
        <p>Numbers are never changed quietly. Every change to the data is a public commit that anyone can inspect.</p>
      </Section>
      <Section heading="Contact">
        <p>
          For now, GitHub is how to reach us for corrections, questions and offers of help. A contact form that does
          not need a GitHub account is planned.
        </p>
      </Section>
      <ul className="mt-10 flex flex-wrap gap-3">
        <li>
          <a href={newIssue("data-correction.yml")} className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-medium text-snow hover:bg-lake-deep">
            Report a data error
          </a>
        </li>
        <li>
          <a href={newIssue("question.yml")} className="inline-flex min-h-12 items-center rounded-full border border-ink/25 px-6 font-medium hover:bg-ink/5">
            Ask a question
          </a>
        </li>
        <li>
          <a href={repoFile("docs/corrections-log.md")} className="inline-flex min-h-12 items-center px-2 text-lake underline underline-offset-4">
            Read the corrections log
          </a>
        </li>
      </ul>
    </Article>
  );
}
