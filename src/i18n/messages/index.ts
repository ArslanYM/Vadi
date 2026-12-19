import type { Locale } from "../config";
import { en, type Messages } from "./en";
import { ur } from "./ur";

const messages: Record<Locale, Messages> = { en, ur };

export function getMessages(locale: Locale): Messages {
  return messages[locale];
}

export type { Messages };
