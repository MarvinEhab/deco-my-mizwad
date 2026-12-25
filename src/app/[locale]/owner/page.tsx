import { getTranslations } from "next-intl/server";

export default async function OwnerPage() {
  const t = await getTranslations("Routes");
  return <main><h1>{t("owner")}</h1></main>;
}
