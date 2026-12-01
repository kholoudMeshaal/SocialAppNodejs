import type { Request, Response } from "express";
import { compareSync, hashSync } from "bcryptjs";
import * as DbService from "../../DB/service/DB.service.js";
import userModel from "../../DB/models/user.model.js";
import { deleteKey, getValue, setValue } from "../../DB/service/redis.service.js";
import { sendEmailOtp } from "./user.helper.js";
import {
  generateTokens,
  generateAccessToken,
  getToken,
  verifyRefreshToken,
  REFRESH_EXPIRES_IN_SECONDS,
} from "../../common/utils/token.util.js";
import { revokedKey } from "../../common/middleware/authentication.js";
import { requireUser } from "../../common/utils/requireUser.js";
import { toPrivateUser, toPublicUser } from "./user.serializer.js";
import { Encrypt } from "../../connection/security/encrypt.js";

const isStale = (changeCredentialAt: Date | undefined, iat: number) =>
  !!changeCredentialAt && Math.floor(changeCredentialAt.getTime() / 1000) > iat;

export const signup = async (req: Request, res: Response) => {
  const { fname, lname, email, password, age, phone, gender } = req.body;
  const lowerEmail = String(email).toLowerCase();

  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  const profile = files?.attachment?.[0];
  const covers = files?.attachments ?? [];
  if (!profile) {
    throw new Error("profile image (attachment) is required", { cause: 400 });
  }

  if (await userModel.findOne({ email: lowerEmail })) {
    throw new Error("Email already exists", { cause: 409 });
  }

  const [user] = await DbService.create({
    model: userModel,
    data: {
      fname,
      lname,
      email: lowerEmail,
      password: hashSync(password, 10),
      age,
      phone: Encrypt(phone),
      gender,
      profileImage: profile.path,
      coverImages: covers.map((f) => f.path),
    },
  });
  if (!user) throw new Error("failed to create user", { cause: 500 });

  await sendEmailOtp({ email: lowerEmail, type: "confirm", subject: "Email Verification Code" });

  return res.status(201).json({
    message: "user created, check your email for the verification code",
    user: { id: user._id, fname: user.fname, lname: user.lname, email: user.email },
  });
};

export const confirmEmail = async (req: Request, res: Response) => {
  const { email, otp } = req.body;
  const lowerEmail = String(email).toLowerCase();
  const otpKey = `otp::confirm::${lowerEmail}`;

  const hashed = await getValue<string>(otpKey);
  if (!hashed) throw new Error("otp expired", { cause: 400 });
  if (!compareSync(otp, hashed)) throw new Error("invalid otp", { cause: 400 });

  const user = await DbService.findOneAndUpdate({
    model: userModel,
    filter: { email: lowerEmail, isConfirmed: false },
    update: { isConfirmed: true },
  });
  if (!user) throw new Error("user not found or already confirmed", { cause: 400 });

  await deleteKey(otpKey);
  await deleteKey(`otp::max::confirm::${lowerEmail}`);

  return res.status(200).json({ message: "email confirmed successfully" });
};

export const resendOtp = async (req: Request, res: Response) => {
  await sendEmailOtp({ email: req.body.email, type: "confirm", subject: "Resend Verification Code" });
  return res.status(200).json({ message: "otp resent successfully" });
};

export const forgetPassword = async (req: Request, res: Response) => {
  await sendEmailOtp({ email: req.body.email, type: "reset", subject: "Reset Password Code" });
  return res.status(200).json({ message: "reset code sent to your email" });
};

export const resetPassword = async (req: Request, res: Response) => {
  const { email, code, password } = req.body;
  const lowerEmail = String(email).toLowerCase();
  const otpKey = `otp::reset::${lowerEmail}`;

  const hashed = await getValue<string>(otpKey);
  if (!hashed) throw new Error("code expired", { cause: 400 });
  if (!compareSync(code, hashed)) throw new Error("invalid code", { cause: 400 });

  const user = await DbService.findOneAndUpdate({
    model: userModel,
    filter: { email: lowerEmail, isConfirmed: true },
    update: { password: hashSync(password, 10), changeCredentialAt: new Date() },
  });
  if (!user) throw new Error("user not found", { cause: 400 });

  await deleteKey(otpKey);
  await deleteKey(`otp::max::reset::${lowerEmail}`);

  return res.status(200).json({ message: "password reset successfully" });
};

export const signin = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await DbService.findOne({
    model: userModel,
    filter: { email: String(email).toLowerCase() },
  });

  if (!user || !user.password || !compareSync(password, user.password)) {
    throw new Error("invalid email or password", { cause: 401 });
  }
  if (!user.isConfirmed) {
    throw new Error("please confirm your email first", { cause: 403 });
  }

  const { access_token, refresh_token } = generateTokens(user);

  return res.status(200).json({
    message: "signed in successfully",
    token: { access_token, refresh_token },
  });
};

export const refreshToken = async (req: Request, res: Response) => {
  const decoded = verifyRefreshToken(getToken(req.headers.authorization));

  if (await getValue(revokedKey(decoded.id, decoded.jti))) {
    throw new Error("token revoked, please login again", { cause: 401 });
  }

  const user = await DbService.findById({ model: userModel, id: decoded.id });
  if (!user || !user.isConfirmed) {
    throw new Error("user not found", { cause: 401 });
  }
  if (isStale(user.changeCredentialAt, decoded.iat)) {
    throw new Error("token expired, please login again", { cause: 401 });
  }

  const access_token = generateAccessToken(user, decoded.jti);
  return res.status(200).json({ message: "done", access_token });
};

export const logOut = async (req: Request, res: Response) => {
  const user = requireUser(req);
  const { flag } = req.query;

  if (flag === "all") {
    await DbService.findByIdAndUpdate({
      model: userModel,
      id: user._id,
      update: { changeCredentialAt: new Date() },
    });
  } else {
    if (!req.decoded) throw new Error("unauthorized", { cause: 401 });
    await setValue({
      key: revokedKey(user._id, req.decoded.jti),
      value: "1",
      ttl: REFRESH_EXPIRES_IN_SECONDS,
    });
  }

  return res.status(200).json({ message: "logged out successfully" });
};

export const getProfile = async (req: Request, res: Response) => {
  return res.status(200).json({ message: "done", user: toPrivateUser(requireUser(req)) });
};

export const sharedProfile = async (req: Request, res: Response) => {
  const id = String(req.params.id);

  const user = await DbService.findById({ model: userModel, id });
  if (!user || !user.isConfirmed) {
    throw new Error("user not found", { cause: 404 });
  }

  const viewer = req.user;
  const isOwner = !!viewer && viewer._id.equals(user._id);
  const isFollower = !!viewer && user.followers.some((u) => u.equals(viewer._id));

  if (user.isPrivate && !isOwner && !isFollower) {
    return res.status(200).json({
      message: "this account is private",
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        profileImage: user.profileImage,
        bio: user.bio,
        isPrivate: true,
        followersCount: user.followers.length,
        followingCount: user.following.length,
      },
    });
  }

  return res.status(200).json({ message: "done", user: toPublicUser(user) });
};

export const updateProfile = async (req: Request, res: Response) => {
  const me = requireUser(req);
  const { fname, lname, age, phone, gender, bio, username } = req.body;

  const updateData: Record<string, unknown> = {};
  if (fname !== undefined) updateData.fname = fname;
  if (lname !== undefined) updateData.lname = lname;
  if (age !== undefined) updateData.age = age;
  if (phone !== undefined) updateData.phone = Encrypt(phone);
  if (gender !== undefined) updateData.gender = gender;
  if (bio !== undefined) updateData.bio = bio;

  if (username !== undefined) {
    const lowerUsername = String(username).toLowerCase();
    const taken = await DbService.findOne({
      model: userModel,
      filter: { username: lowerUsername, _id: { $ne: me._id } },
    });
    if (taken) throw new Error("username already taken", { cause: 409 });
    updateData.username = lowerUsername;
  }

  if (!Object.keys(updateData).length) {
    throw new Error("nothing to update", { cause: 400 });
  }

  const user = await DbService.findByIdAndUpdate({
    model: userModel,
    id: me._id,
    update: updateData,
  });
  if (!user) throw new Error("user not found", { cause: 404 });

  return res.status(200).json({
    message: "profile updated successfully",
    user: toPrivateUser(user),
  });
};

export const updatePrivacy = async (req: Request, res: Response) => {
  const me = requireUser(req);
  const { isPrivate } = req.body as { isPrivate: boolean };

  if (!isPrivate && me.followRequests.length) {
    const requesters = me.followRequests;
    await DbService.updateMany({
      model: userModel,
      filter: { _id: { $in: requesters } },
      update: { $addToSet: { following: me._id } },
    });
    await DbService.updateOne({
      model: userModel,
      filter: { _id: me._id },
      update: {
        $addToSet: { followers: { $each: requesters } },
        $set: { followRequests: [] },
      },
    });
  }

  const user = await DbService.findByIdAndUpdate({
    model: userModel,
    id: me._id,
    update: { isPrivate },
  });
  if (!user) throw new Error("user not found", { cause: 404 });

  return res.status(200).json({
    message: `account is now ${user.isPrivate ? "private" : "public"}`,
    isPrivate: user.isPrivate,
  });
};