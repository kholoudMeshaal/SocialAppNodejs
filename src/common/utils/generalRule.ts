import { z } from "zod";
import { Types } from "mongoose";

export const generalRule = {
  email: z.email({ error: "invalid email" }).transform((v) => v.toLowerCase()),
  password: z.string().min(8, "password must be at least 8 characters"),
  id: z.string().refine((v) => Types.ObjectId.isValid(v), { error: "invalid id" }),
  file: z.object({
    fieldname: z.string(),
    originalname: z.string(),
    encoding: z.string(),
    mimetype: z.string(),
    destination: z.string(),
    filename: z.string(),
    path: z.string(),
    size: z.number(),
  }),
};