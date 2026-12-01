import type { NextFunction, Request, Response } from "express";
import * as DbService from "../../DB/service/DB.service.js";
import userModel from "../../DB/models/user.model.js";
import { exist } from "../../DB/service/redis.service.js";
import { getToken, verifyAccessToken } from "../utils/token.util.js";

export const revokedKey = (userId: unknown, jti: string) => `revoked::${String(userId)}::${jti}`;

const resolveUser = async (authorization?: string) => {
  const decoded = verifyAccessToken(getToken(authorization));

  if (await exist(revokedKey(decoded.id, decoded.jti))) {
    throw new Error("token revoked, please login again", { cause: 401 });
  }

  const user = await DbService.findById({ model: userModel, id: decoded.id });
  if (!user) throw new Error("user not found", { cause: 401 });
  if (!user.isConfirmed) throw new Error("user not confirmed", { cause: 403 });

  if (
    user.changeCredentialAt &&
    Math.floor(user.changeCredentialAt.getTime() / 1000) > decoded.iat
  ) {
    throw new Error("token expired, please login again", { cause: 401 });
  }

  return { user, decoded };
};

export const authentication = async (req: Request, _res: Response, next: NextFunction) => {
  const { user, decoded } = await resolveUser(req.headers.authorization);
  req.user = user;
  req.decoded = decoded;
  next();
};

export const optionalAuthentication = async (req: Request, _res: Response, next: NextFunction) => {
  if (!req.headers.authorization) return next();
  const { user, decoded } = await resolveUser(req.headers.authorization);
  req.user = user;
  req.decoded = decoded;
  next();
};