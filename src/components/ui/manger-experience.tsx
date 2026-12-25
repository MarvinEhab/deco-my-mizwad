"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { MangerScene, type DecorationSlot } from "@/components/scene/manger-scene";

type ReaderMessage = {
  id: string;
  senderName: string | null;
  body: string;
  decoration: string;
  createdAt: string | Date;
};

export function MangerExperience({
  slug,
  slots: initialSlots,
  owner,
  revealed,
  revealAt,
  messageCount: initialMessageCount,
  initialMessages,
}: {
  slug: string;
  slots: DecorationSlot[];
  owner: boolean;
  revealed: boolean;
  revealAt: string;
  messageCount: number;
  initialMessages: ReaderMessage[];
}) {
  const t = useTranslations("Manger");
  const messageT = useTranslations("Message");
  const [slots, setSlots] = useState(initialSlots);
  const [messages, setMessages] = useState(initialMessages);
  const [messageCount, setMessageCount] = useState(initialMessageCount);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [revealOpen, setRevealOpen] = useState(revealed);
  const canRead = owner && revealOpen;

  useEffect(() => {
    const confirmReveal = () => setRevealOpen(true);
    window.addEventListener("mizwad-reveal-confirmed", confirmReveal);
    return () => window.removeEventListener("mizwad-reveal-confirmed", confirmReveal);
  }, []);

  const refreshMessages = useCallback(async () => {
    if (!canRead) return;
    const response = await fetch(`/api/m/${encodeURIComponent(slug)}/messages`, { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as { messages: ReaderMessage[] };
    setMessages(data.messages);
    setSlots(data.messages.map(({ id, decoration }) => ({ id, type: decoration })));
    setMessageCount(data.messages.length);
  }, [canRead, slug]);

  const refreshPublicSummary = useCallback(async () => {
    const response = await fetch(`/api/m/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as { messageCount: number; decorationSlots: DecorationSlot[] };
    setMessageCount(data.messageCount);
    setSlots(data.decorationSlots);
  }, [slug]);

  useEffect(() => {
    const update = () => {
      void refreshPublicSummary();
      if (canRead) void refreshMessages();
    };
    window.addEventListener("mizwad-message-created", update);
    return () => window.removeEventListener("mizwad-message-created", update);
  }, [canRead, refreshMessages, refreshPublicSummary]);

  useEffect(() => {
    if (!canRead) return;
    const timer = window.setTimeout(() => void refreshMessages(), 0);
    return () => window.clearTimeout(timer);
  }, [canRead, refreshMessages]);

  async function action(messageId: string, method: "DELETE" | "POST") {
    setStatus(null);
    try {
      const response = await fetch(`/api/m/${encodeURIComponent(slug)}/messages/${encodeURIComponent(messageId)}`, {
        method,
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error("message-action-failed");
      if (method === "DELETE") {
        setMessages((current) => current.filter((message) => message.id !== messageId));
        setSlots((current) => current.filter((slot) => slot.id !== messageId));
        setMessageCount((current) => Math.max(0, current - 1));
        setSelectedId(null);
        setStatus(t("deleted"));
      } else {
        setStatus(t("reported"));
      }
    } catch {
      setStatus(t("actionFailed"));
    }
  }

  const selected = messages.find((message) => message.id === selectedId);

  return (
    <>
      <p className="mt-2">{t("messageCount", { count: messageCount })}</p>
      <MangerScene slots={slots} revealAt={revealAt} revealed={revealOpen} onSelect={canRead ? setSelectedId : undefined} />
      {revealOpen ? <blockquote dir="rtl" className="mt-5 text-center text-xl leading-9">{t("verse")}</blockquote> : null}
      {!revealOpen ? <p className="mt-3 text-center" role="status">{t("sealed")}</p> : null}
      {canRead ? (
        <section className="mt-6 grid gap-3" aria-labelledby="message-reader-heading">
          <h2 id="message-reader-heading" className="text-2xl font-semibold">{t("readMessages")}</h2>
          {messages.length ? (
            <>
              <h3 className="font-semibold">{t("messageList")}</h3>
              <ul className="grid gap-2">
                {messages.map((message) => (
                  <li key={message.id}>
                    <button type="button" className="w-full rounded-xl border border-wood/30 bg-white/70 p-3 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-midnight" onClick={() => setSelectedId(message.id)}>
                      <span className="font-semibold">{message.senderName || t("anonymous")}</span>
                      <span className="ms-2 text-sm opacity-80">{messageT(`decorations.${message.decoration}`)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {selected ? (
                <article className="grid gap-3 rounded-2xl border border-gold/60 bg-white p-4" aria-live="polite">
                  <h3 className="text-lg font-semibold">{selected.senderName || t("anonymous")}</h3>
                  <p className="whitespace-pre-wrap">{selected.body}</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void action(selected.id, "DELETE")} className="rounded-lg bg-midnight px-3 py-2 text-parchment focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">{t("delete")}</button>
                    <button type="button" onClick={() => void action(selected.id, "POST")} className="rounded-lg border border-wood/40 px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-midnight">{t("report")}</button>
                  </div>
                </article>
              ) : null}
            </>
          ) : <p>{t("emptyMessages")}</p>}
          {status ? <p role="status" aria-live="polite">{status}</p> : null}
        </section>
      ) : null}
    </>
  );
}
