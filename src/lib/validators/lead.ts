import { z } from "zod";
import {
  formatRuPhone,
  isValidDescription,
  isValidEmail,
  isValidPersonName,
  isValidRuPhone,
  isValidTelegram,
  normalizeEmail,
  normalizeTelegram,
  sanitizeDescription,
  sanitizeName,
} from "@/lib/form-fields";

export const leadCreateSchema = z.object({
  source: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9_-]+$/i, "Некорректный источник")
    .default("form"),
  name: z
    .string()
    .transform(sanitizeName)
    .refine(isValidPersonName, {
      message: "Имя: 2–60 символов, только буквы, пробел или дефис",
    }),
  phone: z
    .string()
    .transform((value) => formatRuPhone(value))
    .refine(isValidRuPhone, {
      message: "Телефон: +7 (900) 000-00-00",
    }),
  email: z
    .string()
    .transform(normalizeEmail)
    .refine(isValidEmail, { message: "Некорректный email" }),
  telegram: z
    .string()
    .optional()
    .transform((value) => normalizeTelegram(value ?? ""))
    .refine(isValidTelegram, {
      message: "Telegram: @username, от 5 до 32 символов",
    }),
  description: z
    .string()
    .optional()
    .transform((value) => sanitizeDescription(value ?? ""))
    .refine(isValidDescription, {
      message: "Текст задачи содержит недопустимые фрагменты",
    }),
  consent: z.literal(true, {
    error: "Необходимо согласие на обработку персональных данных",
  }),
  website: z.string().max(0).optional(),
  calculator: z.unknown().optional(),
  utm: z
    .object({
      utm_source: z.string().max(120).optional(),
      utm_medium: z.string().max(120).optional(),
      utm_campaign: z.string().max(120).optional(),
      utm_term: z.string().max(120).optional(),
      utm_content: z.string().max(120).optional(),
    })
    .optional(),
});

export const leadStatusUpdateSchema = z.object({
  status: z.enum([
    "NEW",
    "IN_PROGRESS",
    "WAITING_REPLY",
    "DONE",
    "ARCHIVED",
  ]),
  managerComment: z.string().max(2000).optional(),
});

export type LeadCreateInput = z.infer<typeof leadCreateSchema>;
export type LeadStatusUpdateInput = z.infer<typeof leadStatusUpdateSchema>;
