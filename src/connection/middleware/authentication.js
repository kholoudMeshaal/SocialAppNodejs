import * as DbService from "../../DB/service/DB.service.js";
import userModel from "../../DB/models/user.model.js";
import { exist } from "../../DB/service/redis.service.js";
import { getToken, verifyAccessToken } from "../../utils/token.util.js";

export const revokedKey = (userId, jti) => `revoked::${userId}::${jti}`;

// بترجع اليوزر بعد كل الفحوصات، وبنستخدمها في authentication و optionalAuthentication
const resolveUser = async (authorization) => {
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

export const authentication = async (req, res, next) => {
  const { user, decoded } = await resolveUser(req.headers.authorization);
  req.user = user;
  req.decoded = decoded;
  next();
};

// لو مفيش توكن يعدّي، ولو فيه توكن غلط يرفض
export const optionalAuthentication = async (req, res, next) => {
  if (!req.headers.authorization) return next();
  const { user, decoded } = await resolveUser(req.headers.authorization);
  req.user = user;
  req.decoded = decoded;
  next();
};