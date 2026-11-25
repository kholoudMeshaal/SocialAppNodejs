import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { JWT_ACCESS_SECRET, JWT_REFRESH_SECRET } from "../config/config.service.js";

export const ACCESS_EXPIRES_IN = "15m";
export const REFRESH_EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60;

const payloadOf = (user) => ({ id: user._id.toString(), email: user.email });

export const generateAccessToken = (user, jti = randomUUID()) =>
  jwt.sign(payloadOf(user), JWT_ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES_IN,
    jwtid: jti,
  });

export const generateTokens = (user) => {
  const jti = randomUUID();
  return {
    access_token: generateAccessToken(user, jti),
    refresh_token: jwt.sign(payloadOf(user), JWT_REFRESH_SECRET, {
      expiresIn: REFRESH_EXPIRES_IN_SECONDS,
      jwtid: jti,
    }),
  };
};

// بيقبل "Bearer xxx" أو التوكن لوحده
export const getToken = (authorization) => {
  if (!authorization) {
    throw new Error("token is required", { cause: 401 });
  }
  return authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization;
};

const verify = (token, secret) => {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    throw new Error(
      error.name === "TokenExpiredError" ? "token expired" : "invalid token",
      { cause: 401 }
    );
  }
};

export const verifyAccessToken = (token) => verify(token, JWT_ACCESS_SECRET);
export const verifyRefreshToken = (token) => verify(token, JWT_REFRESH_SECRET);