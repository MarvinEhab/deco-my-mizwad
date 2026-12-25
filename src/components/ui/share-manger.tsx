"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

export function ShareManger() {
  const t = useTranslations("Manger");
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: window.location.href });
      } catch {
        // The visitor may dismiss the native share sheet.
      }
    } else {
      await copyLink();
    }
  }

  function shareWhatsApp() {
    const href = `https://wa.me/?text=${encodeURIComponent(window.location.href)}`;
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <nav aria-label={t("share")} className="flex flex-wrap gap-2">
      <button type="button" onClick={share} className="rounded-xl bg-midnight px-4 py-2 text-parchment focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-midnight">{t("share")}</button>
      <button type="button" onClick={copyLink} className="rounded-xl border border-wood/40 px-4 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-midnight">{copied ? t("copied") : t("copy")}</button>
      <button type="button" onClick={shareWhatsApp} className="rounded-xl border border-wood/40 px-4 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-midnight">{t("whatsapp")}</button>
      {failed ? <span role="status">{t("actionFailed")}</span> : null}
      <Link className="rounded-xl border border-wood/40 px-4 py-2" href={`/${locale}/create`}>{t("createYourOwn")}</Link>
    </nav>
  );
}
