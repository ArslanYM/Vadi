import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

export function GET() {
  return ogImage(
    "Glaciers of Ganderbal",
    "Mapped outlines from 2000 and from the Little Ice Age. Source: GLIMS Glacier Database.",
  );
}
