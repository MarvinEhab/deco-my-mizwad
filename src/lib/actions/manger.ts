"use server";

import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { getDatabase } from "@/db/client";
import { insertManger } from "@/lib/manger-service";
import { mangerThemeSchema, mangerTitleSchema } from "@/lib/manger-input";
import { createOwnerToken, createSlug, hashOwnerToken, ownerCookieName } from "@/lib/owner-token";
import { getRevealAt } from "@/lib/reveal";

export type CreateMangerState = {
  error: "invalid-title" | "invalid-theme" | "database-unavailable" | "create-failed" | null;
  publicUrl: string | null;
  ownerUrl: string | null;
};

const initialState: CreateMangerState = {
  error: null,
  publicUrl: null,
  ownerUrl: null,
};

function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export async function createManger(
  _previous: CreateMangerState = initialState,
  formData: FormData,
): Promise<CreateMangerState> {
  void _previous;
  const titleResult = mangerTitleSchema.safeParse(formData.get("title"));
  if (!titleResult.success) return { ...initialState, error: "invalid-title" };

  const themeResult = mangerThemeSchema.safeParse(formData.get("theme"));
  if (!themeResult.success) return { ...initialState, error: "invalid-theme" };

  const database = getDatabase();
  if (!database) return { ...initialState, error: "database-unavailable" };

  try {
    const slug = createSlug();
    const token = createOwnerToken();
    await insertManger(database, {
      slug,
      title: titleResult.data,
      theme: themeResult.data,
      ownerHash: hashOwnerToken(token),
      revealAt: getRevealAt(),
    });

    const cookieStore = await cookies();
    cookieStore.set(ownerCookieName(slug), token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    const locale = await getLocale();
    const base = siteOrigin();
    return {
      error: null,
      publicUrl: `${base}/${locale}/m/${slug}`,
      ownerUrl: `${base}/${locale}/owner#${slug}.${token}`,
    };
  } catch {
    return { ...initialState, error: "create-failed" };
  }
}
