import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { getDatabase } from "@/db/client";
import { getMangerViewData } from "@/lib/manger-service";
import { ownerCookieName } from "@/lib/owner-token";
import { LeaveMessageForm } from "@/components/ui/leave-message-form";
import { MangerExperience } from "@/components/ui/manger-experience";
import { RevealCountdown } from "@/components/scene/reveal-countdown";
import { ShareManger } from "@/components/ui/share-manger";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function MangerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await getTranslations("Routes");
  const mangerT = await getTranslations("Manger");
  const database = getDatabase();
  const ownerToken = (await cookies()).get(ownerCookieName(slug))?.value;
  const view = database ? await getMangerViewData(database, slug, ownerToken) : undefined;
  const manger = view?.manger;

  if (!database || !manger) {
    return (
      <main className="mx-auto w-full max-w-xl px-5 py-8">
        <h1 className="text-3xl font-bold">{t("manger")}</h1>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-8">
      <h1 className="text-3xl font-bold">{manger.title}</h1>
      <p className="mt-2">{mangerT("messageCount", { count: manger.messageCount })}</p>
      <div className="my-5"><RevealCountdown revealAt={manger.revealAt.toISOString()} /></div>
      <MangerExperience
        slug={manger.slug}
        slots={manger.decorationSlots}
        owner={view.isOwner}
        revealed={view.revealed}
        revealAt={manger.revealAt.toISOString()}
        initialMessages={view.isOwner && view.revealed ? view.messages ?? [] : []}
      />
      <div className="my-5"><ShareManger /></div>
      <section className="mt-8 grid gap-4" aria-labelledby="leave-message-title">
        <h2 id="leave-message-title" className="text-2xl font-semibold">
          {mangerT("leaveTitle")}
        </h2>
        <LeaveMessageForm slug={manger.slug} />
      </section>
    </main>
  );
}
