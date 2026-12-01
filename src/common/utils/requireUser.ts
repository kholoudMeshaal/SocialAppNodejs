import type { Request } from "express";
import { UserDoc } from "../../DB/models/user.model.js";


export const requireUser = (req: Request): UserDoc => {
  if (!req.user) throw new Error("unauthorized", { cause: 401 });
  return req.user;
};
// لو اليوزر التايب بتاعوا انديفايند