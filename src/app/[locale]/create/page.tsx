import { getTranslations } from "next-intl/server";

export default async function CreatePage() {
  const t = await getTranslations("Routes");
  return <main><h1>{t("create")}</h1></main>;
}
