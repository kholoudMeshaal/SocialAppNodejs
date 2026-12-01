import { decrypt } from "../connection/security/encrypt.js";

const safeDecrypt = (value) => {
  if (!value) return "";
  try {
    return decrypt(value);
  } catch {
    return "";
  }
};

// لصاحب الحساب
export const toPrivateUser = (user) => ({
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

// للزوار: من غير إيميل ولا تليفون
export const toPublicUser = (user) => ({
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