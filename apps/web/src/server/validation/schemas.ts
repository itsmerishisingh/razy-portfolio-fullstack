import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(2,"Name is too short").max(100),
  email: z.string().trim().email("Enter a valid email").max(200),
  subject: z.string().trim().min(3,"Subject is too short").max(200),
  message: z.string().trim().min(10,"Message is too short").max(5000),
  website: z.string().max(0,"Spam detected").optional().or(z.literal("")), // honeypot: must stay empty
});
export type ContactInput = z.infer<typeof contactSchema>;
export const projectCreateSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/,"Slug must be lowercase letters, numbers and hyphens").max(100),
  title: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(1000),
  liveUrl: z.string().url().nullable().optional(),
  featured: z.boolean().optional().default(false),
});
export const messagePatchSchema = z.object({ id:z.string().min(1), status:z.enum(["new","read","replied","archived"]) });
