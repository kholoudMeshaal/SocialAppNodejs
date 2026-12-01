import { decrypt } from "../../connection/security/encrypt.js";
import type { UserDoc } from "../../DB/models/user.model.js";

const safeDecrypt = (value?: string): string => {
  if (!value) return "";
  try {
    return decrypt(value);
  } catch {
    return "";
  }
};

export const toPrivateUser = (user: UserDoc) => ({
  id: user._id,
  fname: user.fname,
  lname: user.lname,
  fullName: user.fullName,
  username: user.username,
  email: user.email,
  phone: safeDecrypt(user.phone),
  age: user.age,
  gender: user.gender,
  bio: user.bio,
  profileImage: user.profileImage,
  coverImages: user.coverImages,
  isPrivate: user.isPrivate,
  provider: user.provider,
  followersCount: user.followers.length,
  followingCount: user.following.length,
  createdAt: user.createdAt,
});

export const toPublicUser = (user: UserDoc) => ({
  id: user._id,
  fname: user.fname,
  lname: user.lname,
  fullName: user.fullName,
  username: user.username,
  bio: user.bio,
  profileImage: user.profileImage,
  coverImages: user.coverImages,
  isPrivate: user.isPrivate,
  followersCount: user.followers.length,
  followingCount: user.following.length,
});