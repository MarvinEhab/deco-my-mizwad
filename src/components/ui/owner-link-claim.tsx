"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

type OwnerLinkClaimProps = { locale: "ar" | "en" };

export function OwnerLinkClaim({ locale }: OwnerLinkClaimProps) {
  const t = useTranslations("Owner");
  const router = useRouter();
  const [message, setMessage] = useState(t("claiming"));
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    void Promise.resolve().then(async () => {
      const [slug, token, extra] = window.location.hash.slice(1).split(".");
      if (
        extra !== undefined ||
        !slug ||
        !/^[A-Za-z0-9_-]{16}$/.test(slug) ||
        !token ||
        !/^[A-Za-z0-9_-]{43}$/.test(token)
      ) {
        setMessage(t("invalidLink"));
        return;
      }

      try {
        const response = await fetch("/api/owner", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ locale, slug, token }),
        });
        if (!response.ok) throw new Error("owner-link-rejected");
        router.replace(`/${locale}/m/${encodeURIComponent(slug)}`);
      } catch {
        setMessage(t("claimFailed"));
      }
    });
  }, [locale, router, t]);

  return <p role="status" aria-live="polite" className="mt-5">{message}</p>;
}
