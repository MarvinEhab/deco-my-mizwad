"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { createManger, type CreateMangerState } from "@/lib/actions/manger";

const initialState: CreateMangerState = {
  error: null,
  publicUrl: null,
  ownerUrl: null,
};

export function CreateMangerForm() {
  const t = useTranslations("Create");
  const [state, action, pending] = useActionState(createManger, initialState);

  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="grid gap-2" htmlFor="manger-title">
        <span>{t("name")}</span>
        <input
          id="manger-title"
          name="title"
          required
          maxLength={80}
          autoComplete="off"
          className="rounded-xl border border-wood/40 bg-white px-4 py-3"
        />
      </label>
      <label className="grid gap-2" htmlFor="manger-theme">
        <span>{t("theme")}</span>
        <select
          id="manger-theme"
          name="theme"
          defaultValue="stable"
          className="rounded-xl border border-wood/40 bg-white px-4 py-3"
        >
          <option value="stable">{t("stable")}</option>
          <option value="night-sky">{t("nightSky")}</option>
        </select>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-midnight px-5 py-3 font-semibold text-parchment disabled:opacity-60"
      >
        {pending ? t("creating") : t("submit")}
      </button>
      {state.error ? (
        <p role="alert" className="text-wood">
          {t(`errors.${state.error}`)}
        </p>
      ) : null}
      {state.publicUrl && state.ownerUrl ? (
        <section aria-live="polite" className="grid gap-3 rounded-xl border border-wood/30 p-4">
          <h2 className="font-semibold">{t("created")}</h2>
          <a className="break-all underline" href={state.publicUrl}>{t("publicLink")}</a>
          <a className="break-all underline" href={state.ownerUrl}>{t("ownerLink")}</a>
          <p>{t("ownerLinkWarning")}</p>
        </section>
      ) : null}
    </form>
  );
}
