"use client";

import { useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";

export function RevealCountdown({ revealAt }: { revealAt: string }) {
  const t = useTranslations("Manger");
  const locale = useLocale();
  const now = useSyncExternalStore(
    (notify) => {
      const timer = window.setInterval(notify, 1000);
      return () => window.clearInterval(timer);
    },
    () => Date.now(),
    () => 0,
  );

  const remaining = Math.max(0, new Date(revealAt).getTime() - now);
  if (remaining === 0 && now > 0) return <p className="font-semibold" role="status">{t("revealTitle")}</p>;
  const parts = [
    [t("days"), Math.floor(remaining / 86_400_000)],
    [t("hours"), Math.floor((remaining / 3_600_000) % 24)],
    [t("minutes"), Math.floor((remaining / 60_000) % 60)],
    [t("seconds"), Math.floor((remaining / 1000) % 60)],
  ] as const;
  const number = new Intl.NumberFormat(locale);
  return (
    <section aria-label={t("countdown")} className="rounded-2xl border border-gold/50 bg-white/70 px-4 py-3 text-center">
      <p className="mb-2 text-sm">{t("countdown")}</p>
      <dl className="flex justify-center gap-3" aria-live="off">
        {parts.map(([label, value]) => <div key={label}><dt className="text-xs">{label}</dt><dd className="font-semibold tabular-nums">{number.format(value)}</dd></div>)}
      </dl>
    </section>
  );
}
