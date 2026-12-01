import jwt, { type JwtPayload } from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { JWT_ACCESS_SECRET, JWT_REFRESH_SECRET } from "../../config/config.service.js";
import { UserDoc } from "../../DB/models/user.model.js";


export interface TokenPayload extends JwtPayload {
  id: string;
  email: string;
  jti: string;
  iat: number;
  exp: number;
}

export const ACCESS_EXPIRES_IN = "15m";
export const REFRESH_EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60;

const payloadOf = (user: UserDoc) => ({ id: user._id.toString(), email: user.email });

export const generateAccessToken = (user: UserDoc, jti: string = randomUUID()): string =>
  jwt.sign(payloadOf(user), JWT_ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN, jwtid: jti });

export const generateTokens = (user: UserDoc) => {
  const jti = randomUUID();
  return {
    access_token: generateAccessToken(user, jti),
    refresh_token: jwt.sign(payloadOf(user), JWT_REFRESH_SECRET, {
      expiresIn: REFRESH_EXPIRES_IN_SECONDS,
      jwtid: jti,
    }),
  };
};

export const getToken = (authorization?: string): string => {
  if (!authorization) throw new Error("token is required", { cause: 401 });
  return authorization.startsWith("Bearer ") ? authorization.slice(7) : authorization;
};

const verify = (token: string, secret: string): TokenPayload => {
  try {
    return jwt.verify(token, secret) as TokenPayload;
  } catch (error) {
    const expired = error instanceof Error && error.name === "TokenExpiredError";
    throw new Error(expired ? "token expired" : "invalid token", { cause: 401 });
  }
};

export const verifyAccessToken = (token: string) => verify(token, JWT_ACCESS_SECRET);
export const verifyRefreshToken = (token: string) => verify(token, JWT_REFRESH_SECRET);