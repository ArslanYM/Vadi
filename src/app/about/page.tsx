import type { Metadata } from "next";
import { Article, Section } from "@/components/Article";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Vadi",
  description: "Vadi means valley. It is a non-profit, volunteer-built record of how Kashmir's land, ice and air are changing.",
};

export default function AboutPage() {
  return (
    <Article
      kicker="About"
      title="About Vadi"
      lead="Vadi means valley. It is a non-profit, volunteer-built record of how Kashmir's land, ice and air are changing."
    >
      <Section heading="Who it is for">
        <p>
          Residents, students, journalists, NGOs and policymakers who want to see the evidence for themselves, on a
          phone, without needing to trust anyone&apos;s summary.
        </p>
      </Section>
      <Section heading="What is here now">
        <p>
          Four indicators: tree cover loss and glacier outlines for the ten districts of the Kashmir valley, and
          modelled air quality and seven decades of temperature and snowfall for Srinagar.
        </p>
        <p>
          Next: ground-monitor air quality, alpine lakes, recent glacier outlines, and photographs contributed by
          people who live here.
        </p>
      </Section>
      <Section heading="What Vadi is not">
        <p>
          It is not a campaign and takes no political position. It reports measurements, says how sure they are, and
          leaves conclusions to the reader.
        </p>
      </Section>
      <Section heading="Open by design">
        <p>
          The code is under the MIT licence. Our text and the datasets we produce are under CC BY 4.0, except the
          district outlines, which keep the ODbL licence of their source. You may reuse all of it with credit.
        </p>
      </Section>
      <Section heading="Your privacy">
        <p>
          Vadi sets no cookies, runs no analytics and has no accounts. Map tiles load from OpenFreeMap and
          Amazon&apos;s open data servers, which, like any web server, see your IP address.
        </p>
      </Section>
      <p className="mt-10">
        <a href={`${site.repo}/blob/main/CONTRIBUTING.md`} className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-medium text-snow hover:bg-lake-deep">
          Contribute on GitHub
        </a>
      </p>
    </Article>
  );
}
