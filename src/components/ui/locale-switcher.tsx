"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Routes");
  const target = locale === "ar" ? "en" : "ar";
  const href = pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${target}`) || `/${target}`;

  function retainOwnerFragment(event: React.MouseEvent<HTMLAnchorElement>) {
    if (window.location.hash) event.currentTarget.href = `${href}${window.location.hash}`;
  }

  return (
    <a href={href} onClick={retainOwnerFragment} lang={target} className="inline-flex rounded-lg border border-wood/40 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-midnight" aria-label={t("language")}>
      {locale === "ar" ? t("switchToEnglish") : t("switchToArabic")}
    </a>
  );
}
