import joi from "joi";
import { Types } from "mongoose";

export const generalRule = {
  email: joi.string().email({ tlds: { allow: false } }),
  password: joi.string().min(8),
  id: joi.string().custom((value, helpers) =>
    Types.ObjectId.isValid(value) ? value : helpers.message("invalid id")
  ),
  files: joi.object({
    fieldname: joi.string(),
    originalname: joi.string(),
    encoding: joi.string(),
    mimetype: joi.string(),
    destination: joi.string(),
    filename: joi.string(),
    path: joi.string(),
    size: joi.number(),
  }),
};