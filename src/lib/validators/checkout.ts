import { z } from "zod";

/** Normalise un numéro burkinabè vers +226XXXXXXXX */
export function normalizeBurkinaPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");

  if (digits.startsWith("226") && digits.length === 11) {
    return `+${digits}`;
  }
  if (digits.length === 8) {
    return `+226${digits}`;
  }
  if (digits.startsWith("0") && digits.length === 9) {
    return `+226${digits.slice(1)}`;
  }
  return null;
}

export const checkoutSchema = z
  .object({
    firstName: z.string().trim().min(2, "Prénom requis (2 caractères min.)").max(80),
    lastName: z.string().trim().min(2, "Nom requis (2 caractères min.)").max(80),
    phone: z.string().trim().min(8, "Numéro de téléphone requis"),
    residenceZone: z.string().trim().min(2, "Zone d'habitation requise").max(120),
    email: z
      .string()
      .trim()
      .email("Email invalide")
      .optional()
      .or(z.literal("")),
    wantsDelivery: z.boolean(),
    deliveryZoneId: z.string().optional(),
    idempotencyKey: z.string().uuid(),
    website: z.string().max(0).optional(), // honeypot
  })
  .superRefine((data, ctx) => {
    if (!normalizeBurkinaPhone(data.phone)) {
      ctx.addIssue({
        code: "custom",
        message: "Numéro invalide. Format attendu : +226 XX XX XX XX ou 0X XX XX XX XX",
        path: ["phone"],
      });
    }
    if (data.wantsDelivery && !data.deliveryZoneId) {
      ctx.addIssue({
        code: "custom",
        message: "Sélectionnez une zone de livraison",
        path: ["deliveryZoneId"],
      });
    }
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const paymentMethodSchema = z.enum(["MOBILE_MONEY", "CARD"]);
