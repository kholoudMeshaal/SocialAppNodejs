import type { Request, Response } from "express";
import * as DbService from "../../DB/service/DB.service.js";
import userModel from "../../DB/models/user.model.js";
import { requireUser } from "../../common/utils/requireUser.js";

const PUBLIC_FIELDS = "fname lname username profileImage bio isPrivate";

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchUsers = async (req: Request, res: Response) => {
  const me = requireUser(req);
  const q = String(req.query.q ?? "");
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const regex = new RegExp(escapeRegex(q.trim()), "i");

  const filter = {
    _id: { $ne: me._id },
    isConfirmed: true,
    $or: [{ fname: regex }, { lname: regex }, { username: regex }],
  };

  const users = await DbService.find({
    model: userModel,
    filter,
    options: {
      select: PUBLIC_FIELDS,
      sort: { username: 1, fname: 1 },
      skip: (page - 1) * limit,
      limit,
    },
  });
  const total = await userModel.countDocuments(filter);

  const results = users.map((u) => ({
    ...u.toObject(),
    isFollowing: me.following.some((f) => f.equals(u._id)),
  }));

  return res.status(200).json({
    message: "done",
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    users: results,
  });
};

export const getSuggestions = async (req: Request, res: Response) => {
  const me = requireUser(req);
  const limit = Number(req.query.limit) || 10;

  const requested = await DbService.find({
    model: userModel,
    filter: { followRequests: me._id },
    options: { select: "_id" },
  });
  const excluded = [me._id, ...me.following, ...requested.map((u) => u._id)];

  const mutual = await userModel.aggregate<{ _id: (typeof me)["_id"]; mutualCount: number }>([
    { $match: { _id: { $in: me.following } } },
    { $unwind: "$following" },
    { $match: { following: { $nin: excluded } } },
    { $group: { _id: "$following", mutualCount: { $sum: 1 } } },
    { $sort: { mutualCount: -1 } },
    { $limit: limit },
  ]);

  const mutualCounts = new Map(mutual.map((m) => [String(m._id), m.mutualCount]));
  const mutualIds = mutual.map((m) => m._id);

  const mutualUsers = await DbService.find({
    model: userModel,
    filter: { _id: { $in: mutualIds }, isConfirmed: true },
    options: { select: PUBLIC_FIELDS },
  });

  const suggestions: Record<string, unknown>[] = mutualUsers
    .map((u) => ({
      ...u.toObject(),
      reason: "followed by people you follow",
      mutualCount: mutualCounts.get(String(u._id)) ?? 0,
    }))
    .sort((a, b) => b.mutualCount - a.mutualCount);

  if (suggestions.length < limit) {
    const taken = [...excluded, ...mutualIds];
    const popular = await userModel.aggregate([
      { $match: { _id: { $nin: taken }, isConfirmed: true } },
      { $addFields: { followersCount: { $size: "$followers" } } },
      { $sort: { followersCount: -1, createdAt: -1 } },
      { $limit: limit - suggestions.length },
      {
        $project: {
          fname: 1, lname: 1, username: 1,
          profileImage: 1, bio: 1, isPrivate: 1, followersCount: 1,
        },
      },
    ]);
    suggestions.push(...popular.map((u) => ({ ...u, reason: "popular" })));
  }

  return res.status(200).json({ message: "done", count: suggestions.length, suggestions });
};