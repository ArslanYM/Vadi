"use client";

import { useEffect } from "react";
import { asset } from "@/lib/site";

/** Registers /sw.js so pages and data already seen keep working offline. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(asset("/sw.js")).catch(() => {
        // Offline support is a bonus; the site works without it.
      });
    }
  }, []);
  return null;
}
