import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function MangerPage() {
  const t = await getTranslations("Routes");
  return <main><h1>{t("manger")}</h1></main>;
}
