import { getTranslations } from "next-intl/server";
import { CreateMangerForm } from "@/components/ui/create-manger-form";

export default async function CreatePage() {
  const t = await getTranslations("Routes");
  return (
    <main className="mx-auto w-full max-w-xl px-5 py-8">
      <h1 className="text-3xl font-bold">{t("create")}</h1>
      <CreateMangerForm />
    </main>
  );
}
