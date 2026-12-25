import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { getLocale } from "next-intl/server";

export default async function HomePage() {
  const t = await getTranslations("Routes");
  const locale = await getLocale();
  return (
    <main className="mx-auto grid w-full max-w-xl gap-5 px-5 py-10 text-center">
      <h1 className="text-4xl font-bold">{t("home")}</h1>
      <p>{t("tagline")}</p>
      <Link className="mx-auto rounded-xl bg-midnight px-5 py-3 font-semibold text-parchment focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-midnight" href={`/${locale}/create`}>{t("create")}</Link>
      <Link className="mx-auto rounded-lg underline underline-offset-4" href={`/${locale}/privacy`}>{t("privacy")}</Link>
    </main>
  );
}
