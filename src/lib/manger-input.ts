import { z } from "zod";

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
