import { z } from "zod";

export const checkoutPayloadSchema = z.object({
  customer: z.object({
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    email: z.string().email(),
    phone: z.string().trim().min(4),
  }),
  shippingAddress: z.object({
    line1: z.string().trim().min(1),
    line2: z.string().trim().optional(),
    city: z.string().trim().min(1),
    state: z.string().trim().min(1),
    postalCode: z.string().trim().min(1),
    country: z.string().trim().min(1),
  }),
  paymentMethod: z.enum(["COD", "CARD"]).default("COD"),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        size: z.string().trim().min(1),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

export type ParsedCheckoutPayload = z.infer<typeof checkoutPayloadSchema>;
