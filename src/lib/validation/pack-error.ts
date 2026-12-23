import { z } from "zod";

export const packErrorSchema = z.object({
  userId: z.string().min(1, { error: "Kies een student" }),
  date: z.string().min(1, { error: "Datum is verplicht" }),
  description: z.string().trim().min(1, { error: "Beschrijf de pakfout" }).max(1000),
});