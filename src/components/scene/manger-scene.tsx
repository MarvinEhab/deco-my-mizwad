"use client";

import { useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

export type DecorationSlot = { id: string; type: string };

const symbols: Record<string, string> = {
  lamb: "🐑",
  dove: "🕊️",
  candle: "🕯️",
  bell: "🔔",
  straw: "🌾",
  gold: "✨",
  frankincense: "🌿",
  myrrh: "🌹",
  staff: "⚕",
  kahk: "🍪",
  star: "✦",
  orb: "●",
  ribbon: "❋",
  leaf: "❧",
};

export function MangerScene({
  slots,
  revealAt,
  revealed,
  onSelect,
}: {
  slots: DecorationSlot[];
  revealAt: string;
  revealed: boolean;
  onSelect?: (id: string) => void;
}) {
  const t = useTranslations("Manger");
  const messageT = useTranslations("Message");
  const reduceMotion = useReducedMotion();
  const now = useSyncExternalStore(
    (notify) => {
      const timer = window.setInterval(notify, 1000);
      return () => window.clearInterval(timer);
    },
    () => Date.now(),
    () => 0,
  );
  const [page, setPage] = useState(0);
  const pageSize = 30;
  const pageCount = Math.max(1, Math.ceil(slots.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = slots.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const warmth = slots.length >= 30 ? 3 : slots.length >= 15 ? 2 : slots.length >= 5 ? 1 : 0;
  const revealTime = new Date(revealAt).getTime();
  const approachStart = revealTime - 14 * 86_400_000;
  const approachProgress = now > 0
    ? Math.min(1, Math.max(0, Math.floor((now - approachStart) / 86_400_000) / 14))
    : 0;

  return (
    <section className="grid gap-3" aria-label={t("scene")}>
      <div className={`scene-diorama scene-warm-${warmth} relative isolate mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[2rem] border border-gold/40 bg-[#17264b] shadow-xl`} role="group" aria-label={t("scene")}>
        <div className="scene-stars absolute inset-0" aria-hidden="true" />
        <div className="scene-moon absolute start-[12%] top-[16%] size-12 rounded-full bg-gold/90 blur-[1px]" aria-hidden="true" />
        <div className={`scene-glow scene-glow-${warmth}`} aria-hidden="true" />
        <motion.span
          aria-hidden="true"
          className="absolute start-[18%] top-[44%] z-10 text-3xl text-gold drop-shadow-[0_0_12px_#e8b64c]"
          initial={false}
          animate={revealed
            ? { x: 86, y: -158, scale: 1.25, opacity: 1 }
            : { x: 205 - approachProgress * 110, y: -24 * approachProgress, scale: 0.8 + approachProgress * 0.2, opacity: 0.28 + approachProgress * 0.66 }}
          transition={{ duration: reduceMotion ? 0 : 2.2, ease: "easeOut" }}
        >✦</motion.span>
        <svg className="absolute inset-x-0 bottom-0 h-[72%] w-full" viewBox="0 0 390 430" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#263b35" d="M0 114 74 30l70 96 82-82 85 89 79-60v357H0Z" />
          <path fill="#6b4226" d="M0 180 195 15l195 165v250H0Z" />
          <path fill="#3d2b25" d="M51 193 195 70l144 123v237H51Z" />
          <path fill="#f6ebd4" d="M87 208 195 111l108 97v222H87Z" />
          <path fill="#d9a75a" d="M69 355q125-48 252 0v75H69Z" />
          <path fill="#8b5a31" d="M98 282h194v133H98z" />
          <path fill="#d9a75a" d="M82 351q113-59 226 0v21q-113-58-226 0Z" />
          <path fill="#6b4226" d="m63 364 264 0v18H63z" />
          <path fill="#e8b64c" d="M195 145 178 183l17-7 17 7z" />
        </svg>
        <div className="pointer-events-none absolute inset-x-[18%] bottom-[17%] grid grid-cols-6 gap-2" aria-hidden="true">
          {visible.map((slot, index) => (
            onSelect ? (
              <button key={slot.id} type="button" onClick={() => onSelect(slot.id)} aria-label={messageT(`decorations.${slot.type}`)} className={`grid aspect-square place-items-center rounded-full border border-gold/70 bg-midnight/80 text-lg text-gold shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${index % 3 === 1 ? "-translate-y-2" : ""}`}>
                {symbols[slot.type] ?? "✦"}
              </button>
            ) : (
              <span key={slot.id} aria-hidden="true" className={`grid aspect-square place-items-center rounded-full border border-gold/70 bg-midnight/80 text-lg text-gold shadow ${index % 3 === 1 ? "-translate-y-2" : ""}`}>
                {symbols[slot.type] ?? "✦"}
              </span>
            )
          ))}
        </div>
        <p className="absolute inset-x-0 bottom-2 text-center text-xs text-parchment">{t("scene")}</p>
      </div>
      {slots.length > pageSize ? (
        <div className="flex items-center justify-between gap-3" aria-label={t("decorations")}>
          <button type="button" className="rounded-lg border border-wood/40 px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-midnight" onClick={() => setPage((currentPage - 1 + pageCount) % pageCount)}>{t("previous")}</button>
          <span aria-live="polite">{t("page", { page: currentPage + 1, pages: pageCount })}</span>
          <button type="button" className="rounded-lg border border-wood/40 px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-midnight" onClick={() => setPage((currentPage + 1) % pageCount)}>{t("next")}</button>
        </div>
      ) : null}
    </section>
  );
}
