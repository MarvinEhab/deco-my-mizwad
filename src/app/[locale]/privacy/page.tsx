import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { getLocale } from "next-intl/server";

export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");
  const locale = await getLocale();
  return (
    <main className="mx-auto grid w-full max-w-2xl gap-5 px-5 py-8">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="leading-8">{t("body")}</p>
      <Link className="underline underline-offset-4" href={`/${locale}`}>{t("back")}</Link>
    </main>
  );
}
