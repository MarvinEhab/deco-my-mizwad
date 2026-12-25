import { getTranslations } from "next-intl/server";
import { OwnerLinkClaim } from "@/components/ui/owner-link-claim";

export default async function OwnerPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("Routes");
  return (
    <main className="mx-auto w-full max-w-xl px-5 py-8">
      <h1 className="text-3xl font-bold">{t("owner")}</h1>
      <OwnerLinkClaim locale={locale as "ar" | "en"} />
    </main>
  );
}
