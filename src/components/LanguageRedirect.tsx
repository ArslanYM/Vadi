"use client";

import { useEffect } from "react";
import { defaultLocale, isLocale } from "@/i18n/config";

export function LanguageRedirect() {
  useEffect(() => {
    const preferred = navigator.languages
      .map((tag) => tag.split("-")[0])
      .find((code) => isLocale(code));
    window.location.replace(`/${preferred ?? defaultLocale}/${window.location.search}${window.location.hash}`);
  }, []);
  return null;
}
