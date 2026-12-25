import { getTranslations } from "next-intl/server";

export default async function PrivacyPage() {
  const t = await getTranslations("Routes");
  return <main><h1>{t("privacy")}</h1></main>;
}
