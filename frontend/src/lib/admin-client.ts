"use client";

import { api } from "@/lib/client-api";

/** Public pages are cached for speed; after an admin save this clears the cache so visitors see the change at once. */
export async function refreshPublicPages(): Promise<void> {
  try {
    await fetch("/admin/revalidate", { method: "POST", credentials: "same-origin" });
  } catch {
    /* the cache expires on its own within the hour */
  }
}

export const adminApi = api;
