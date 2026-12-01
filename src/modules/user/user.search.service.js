import * as DbService from "../../DB/service/DB.service.js";
import userModel from "../../DB/models/user.model.js";

const PUBLIC_FIELDS = "fname lname username profileImage bio isPrivate";

// بيهرّب الحروف الخاصة في الـ regex عشان اليوزر ما يكسرش البحث
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchUsers = async (req, res) => {
const q = req.query.q;
const page = Number(req.query.page) || 1;
const limit = Number(req.query.limit) || 10;
const regex = new RegExp(escapeRegex(q.trim()), "i");


  const filter = {
    _id: { $ne: req.user._id },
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

  // نضيف حالة المتابعة لكل نتيجة
  const results = users.map((u) => ({
    ...u.toObject(),
    isFollowing: req.user.following.some((f) => f.equals(u._id)),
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

export const getSuggestions = async (req, res) => {
const limit = Number(req.query.limit) || 10;
  const me = req.user;

  // اللي هنستبعدهم: أنا + اللي بتابعهم + اللي بعتلهم طلب
  const requested = await DbService.find({
    model: userModel,
    filter: { followRequests: me._id },
    options: { select: "_id" },
  });
  const excluded = [me._id, ...me.following, ...requested.map((u) => u._id)];

  // 1) أصدقاء الأصدقاء: بنجمّع اللي بيتابعهم اللي أنا بتابعهم
  const mutual = await userModel.aggregate([
    { $match: { _id: { $in: me.following } } },
    { $unwind: "$following" },
    { $match: { following: { $nin: excluded } } },
    { $group: { _id: "$following", mutualCount: { $sum: 1 } } },
    { $sort: { mutualCount: -1 } },
    { $limit: limit },
  ]);

  const mutualCounts = new Map(mutual.map((m) => [m._id.toString(), m.mutualCount]));
  const mutualIds = mutual.map((m) => m._id);

  const mutualUsers = await DbService.find({
    model: userModel,
    filter: { _id: { $in: mutualIds }, isConfirmed: true },
    options: { select: PUBLIC_FIELDS },
  });

  const suggestions = mutualUsers
    .map((u) => ({
      ...u.toObject(),
      reason: "followed by people you follow",
      mutualCount: mutualCounts.get(u._id.toString()),
    }))
    .sort((a, b) => b.mutualCount - a.mutualCount);

  // 2) لو مش كفاية، نكمّل بالأكتر شعبية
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