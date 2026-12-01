import { z } from "zod";
import { generalRule } from "../../common/utils/generalRule.js";
import type { ValidationSchema } from "../../common/middleware/validation.js";

const otp = z.string().regex(/^[0-9]{6}$/, "must be 6 digits");

export const signUpSchema: ValidationSchema = {
  body: z.strictObject({
    fname: z.string().min(3).max(20),
    lname: z.string().min(3).max(20),
    email: generalRule.email,
    password: generalRule.password,
    age: z.coerce.number().min(13).max(100), // form-data بيبعت نص
    phone: z.string().min(1),
    gender: z.enum(["male", "female"]),
  }),
  files: z.object({
    attachment: z.array(generalRule.file).min(1, "profile image is required"),
    attachments: z.array(generalRule.file).optional(),
  }),
};

export const confirmEmailSchema: ValidationSchema = {
  body: z.strictObject({ email: generalRule.email, otp }),
};

export const resendOtpSchema: ValidationSchema = {
  body: z.strictObject({ email: generalRule.email }),
};

export const forgetPasswordSchema: ValidationSchema = {
  body: z.strictObject({ email: generalRule.email }),
};

export const resetPasswordSchema: ValidationSchema = {
  body: z.strictObject({
    email: generalRule.email,
    code: otp,
    password: generalRule.password,
  }),
};

export const signInSchema: ValidationSchema = {
  body: z.strictObject({
    email: generalRule.email,
    password: generalRule.password,
  }),
};

export const refreshTokenSchema: ValidationSchema = {
  headers: z.looseObject({ authorization: z.string().min(1) }),
};

export const logOutSchema: ValidationSchema = {
  query: z.object({ flag: z.enum(["all"]).optional() }),
};

export const sharedProfileSchema: ValidationSchema = {
  params: z.object({ id: generalRule.id }),
};

export const userIdSchema: ValidationSchema = {
  params: z.object({ id: generalRule.id }),
};

export const privacySchema: ValidationSchema = {
  body: z.strictObject({ isPrivate: z.boolean() }),
};

export const updateProfileSchema: ValidationSchema = {
  body: z.strictObject({
    fname: z.string().min(3).max(20).optional(),
    lname: z.string().min(3).max(20).optional(),
    username: z
      .string()
      .regex(/^[a-zA-Z0-9_.]{3,30}$/, "username must be 3-30 chars: letters, numbers, _ or .")
      .optional(),
    bio: z.string().max(200).optional(),
    age: z.coerce.number().min(13).max(100).optional(),
    phone: z.string().min(1).optional(),
    gender: z.enum(["male", "female"]).optional(),
  }),
};

export const searchSchema: ValidationSchema = {
  query: z.object({
    q: z.string().trim().min(1).max(50),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  }),
};

export const suggestionsSchema: ValidationSchema = {
  query: z.object({
    limit: z.coerce.number().int().min(1).max(30).optional(),
  }),
};