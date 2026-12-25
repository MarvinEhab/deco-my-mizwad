"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { decorationTypes, type DecorationType } from "@/lib/decorations";

type LeaveMessageFormProps = { slug: string };

export function LeaveMessageForm({ slug }: LeaveMessageFormProps) {
  const t = useTranslations("Message");
  const [senderName, setSenderName] = useState("");
  const [body, setBody] = useState("");
  const [decoration, setDecoration] = useState<DecorationType>(decorationTypes[0]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "limited">("idle");
  const characterCount = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(body)).length;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    try {
      const response = await fetch(`/api/m/${encodeURIComponent(slug)}/messages`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ senderName, body, decoration }),
      });
      if (response.status === 429) {
        setStatus("limited");
        return;
      }
      if (!response.ok) throw new Error("message-rejected");
      setSenderName("");
      setBody("");
      setStatus("sent");
      window.dispatchEvent(new Event("mizwad-message-created"));
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <label className="grid gap-2" htmlFor="sender-name">
        <span>{t("nameOptional")}</span>
        <input
          id="sender-name"
          value={senderName}
          onChange={(event) => setSenderName(event.target.value)}
          maxLength={120}
          autoComplete="nickname"
          className="rounded-xl border border-wood/40 bg-white px-4 py-3"
        />
      </label>
      <fieldset className="grid gap-2">
        <legend>{t("decoration")}</legend>
        <div className="flex flex-wrap gap-2">
          {decorationTypes.map((type) => (
            <label key={type} className="cursor-pointer">
              <input
                className="peer sr-only"
                type="radio"
                name="decoration"
                value={type}
                checked={decoration === type}
                onChange={() => setDecoration(type)}
              />
              <span className="inline-block rounded-full border border-wood/40 px-3 py-2 peer-checked:bg-gold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-midnight">
                {t(`decorations.${type}`)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2" htmlFor="message-body">
        <span>{t("body")}</span>
        <textarea
          id="message-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          required
          maxLength={1000}
          rows={5}
          className="resize-y rounded-xl border border-wood/40 bg-white px-4 py-3"
        />
        <span className="text-sm" aria-live="polite">{characterCount}/500</span>
      </label>
      <button
        disabled={status === "sending"}
        className="rounded-xl bg-midnight px-5 py-3 font-semibold text-parchment disabled:opacity-60"
      >
        {status === "sending" ? t("sending") : t("submit")}
      </button>
      {status !== "idle" && status !== "sending" ? (
        <p role="status" aria-live="polite">
          {status === "sent"
            ? t("sent")
            : status === "limited"
              ? t("rateLimited")
              : t("failed")}
        </p>
      ) : null}
    </form>
  );
}
