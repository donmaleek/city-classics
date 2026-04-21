import { z } from "zod";

export const productSchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  subtitle: z.string().trim().min(1),
  description: z.string().trim().min(1),
  category: z.enum(["suits", "shirts", "outerwear", "footwear"]),
  color: z.string().trim().min(1),
  material: z.string().trim().min(1),
  fit: z.string().trim().min(1),
  price: z.number().int().nonnegative(),
  compareAtPrice: z.number().int().nonnegative().optional().nullable(),
  stock: z.number().int().nonnegative(),
  sizes: z.array(z.string().trim().min(1)).min(1),
  featured: z.boolean().default(false),
  image: z.string().trim().min(1),
});

export type ParsedProductInput = z.infer<typeof productSchema>;
