import { z } from "zod";
import { decorationTypes } from "@/lib/decorations";

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export function graphemeCount(value: string) {
  return [...segmenter.segment(value)].length;
}

export const mangerTitleSchema = z
  .string()
  .trim()
  .refine((value) => {
    const count = graphemeCount(value);
    return count >= 1 && count <= 40 && Buffer.byteLength(value, "utf8") <= 1600;
  });

export const mangerThemeSchema = z.enum(["stable", "night-sky"]);

const optionalSenderNameSchema = z
  .string()
  .optional()
  .nullable()
  .transform((value) => value?.trim() || null)
  .refine(
    (value) =>
      value === null ||
      (graphemeCount(value) <= 40 && Buffer.byteLength(value, "utf8") <= 1600),
  );

export const messageInputSchema = z.object({
  senderName: optionalSenderNameSchema,
  body: z
    .string()
    .transform((value) => value.trim())
    .refine((value) => graphemeCount(value) >= 1 && graphemeCount(value) <= 500)
    .refine((value) => Buffer.byteLength(value, "utf8") <= 8000),
  decoration: z.enum(decorationTypes),
});
