import * as DbService from "../../DB/service/DB.service.js";
import userModel from "../../DB/models/user.model.js";

const findTarget = async (id) => {
  const target = await DbService.findById({ model: userModel, id });
  if (!target || !target.isConfirmed) {
    throw new Error("user not found", { cause: 404 });
  }
  return target;
};

const link = async (followerId, targetId) => {
  await DbService.updateOne({
    model: userModel,
    filter: { _id: followerId },
    update: { $addToSet: { following: targetId } },
  });
  await DbService.updateOne({
    model: userModel,
    filter: { _id: targetId },
    update: { $addToSet: { followers: followerId }, $pull: { followRequests: followerId } },
  });
};

export const follow = async (req, res) => {
  const { id } = req.params;
  const me = req.user;

  if (me._id.equals(id)) {
    throw new Error("you cannot follow yourself", { cause: 400 });
  }
  const target = await findTarget(id);

  if (me.following.some((u) => u.equals(target._id))) {
    throw new Error("you already follow this user", { cause: 409 });
  }
  if (target.followRequests.some((u) => u.equals(me._id))) {
    throw new Error("follow request already sent", { cause: 409 });
  }

  if (target.isPrivate) {
    await DbService.updateOne({
      model: userModel,
      filter: { _id: target._id },
      update: { $addToSet: { followRequests: me._id } },
    });
    return res.status(202).json({ message: "follow request sent", status: "pending" });
  }

  await link(me._id, target._id);
  return res.status(200).json({ message: "followed successfully", status: "following" });
};

export const unfollow = async (req, res) => {
  const { id } = req.params;
  const me = req.user;
  const target = await findTarget(id);

  await DbService.updateOne({
    model: userModel,
    filter: { _id: me._id },
    update: { $pull: { following: target._id } },
  });
  await DbService.updateOne({
    model: userModel,
    filter: { _id: target._id },
    update: { $pull: { followers: me._id, followRequests: me._id } },
  });

  return res.status(200).json({ message: "unfollowed successfully" });
};

// صاحب الحساب يشوف الطلبات المعلّقة
export const getFollowRequests = async (req, res) => {
  const users = await DbService.find({
    model: userModel,
    filter: { _id: { $in: req.user.followRequests } },
    options: { select: "fname lname username profileImage" },
  });
  return res.status(200).json({ message: "done", requests: users });
};

export const acceptFollowRequest = async (req, res) => {
  const { id } = req.params;
  const me = req.user;

  if (!me.followRequests.some((u) => u.equals(id))) {
    throw new Error("no follow request from this user", { cause: 404 });
  }
  await link(id, me._id);
  return res.status(200).json({ message: "follow request accepted" });
};

export const rejectFollowRequest = async (req, res) => {
  const { id } = req.params;

  await DbService.updateOne({
    model: userModel,
    filter: { _id: req.user._id },
    update: { $pull: { followRequests: id } },
  });
  return res.status(200).json({ message: "follow request rejected" });
};

export const getFollowers = async (req, res) => {
  const target = await findTarget(req.params.id);
  await assertCanView(req.user, target);

  const users = await DbService.find({
    model: userModel,
    filter: { _id: { $in: target.followers } },
    options: { select: "fname lname username profileImage" },
  });
  return res.status(200).json({ message: "done", count: users.length, users });
};

export const getFollowing = async (req, res) => {
  const target = await findTarget(req.params.id);
  await assertCanView(req.user, target);

  const users = await DbService.find({
    model: userModel,
    filter: { _id: { $in: target.following } },
    options: { select: "fname lname username profileImage" },
  });
  return res.status(200).json({ message: "done", count: users.length, users });
};

// الحساب الخاص: صاحبه أو متابعيه بس يشوفوا القوائم
const assertCanView = async (viewer, target) => {
  if (!target.isPrivate) return;
  const isOwner = viewer._id.equals(target._id);
  const isFollower = target.followers.some((u) => u.equals(viewer._id));
  if (!isOwner && !isFollower) {
    throw new Error("this account is private", { cause: 403 });
  }
};