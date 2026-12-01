import { Router } from "express";
import * as US from "./user.services.js";
import * as FS from "./user.follow.service.js";
import * as SS from "./user.search.service.js";
import { authentication, optionalAuthentication } from "../../common/middleware/authentication.js";
import { validation } from "../../common/middleware/validation.js";
import { multerLocal } from "../../common/middleware/multer.js";

import {
  signUpSchema, confirmEmailSchema, resendOtpSchema, forgetPasswordSchema,
  resetPasswordSchema, signInSchema, refreshTokenSchema, logOutSchema,
  sharedProfileSchema, updateProfileSchema, userIdSchema, privacySchema,
  searchSchema, suggestionsSchema,
} from "./user.validation.js";
import { multerEnum } from "../../common/enum/multer.enum.js";

const userRouter = Router();

// Auth
userRouter.post(
  "/signup",
  multerLocal({
    customPath: "users",
    customTypes: [multerEnum.image, multerEnum.imagePng, multerEnum.imageJpg],
  }).fields([
    { name: "attachment", maxCount: 1 },
    { name: "attachments", maxCount: 5 },
  ]),
  validation(signUpSchema),
  US.signup
);
userRouter.patch("/confirmEmail", validation(confirmEmailSchema), US.confirmEmail);
userRouter.patch("/resendOtp", validation(resendOtpSchema), US.resendOtp);
userRouter.patch("/forgetPassword", validation(forgetPasswordSchema), US.forgetPassword);
userRouter.patch("/resetPassword", validation(resetPasswordSchema), US.resetPassword);
userRouter.post("/signin", validation(signInSchema), US.signin);
userRouter.post("/refreshToken", validation(refreshTokenSchema), US.refreshToken);
userRouter.patch("/logOut", authentication, validation(logOutSchema), US.logOut);

// Profile
userRouter.get("/profile", authentication, US.getProfile);
userRouter.get("/sharedProfile/:id", optionalAuthentication, validation(sharedProfileSchema), US.sharedProfile);
userRouter.patch("/updateProfile", authentication, validation(updateProfileSchema), US.updateProfile);
userRouter.patch("/privacy", authentication, validation(privacySchema), US.updatePrivacy);

// Search (قبل أي /:id)
userRouter.get("/search", authentication, validation(searchSchema), SS.searchUsers);
userRouter.get("/suggestions", authentication, validation(suggestionsSchema), SS.getSuggestions);

// Follow
userRouter.get("/follow/requests", authentication, FS.getFollowRequests);
userRouter.patch("/follow/requests/:id/accept", authentication, validation(userIdSchema), FS.acceptFollowRequest);
userRouter.delete("/follow/requests/:id", authentication, validation(userIdSchema), FS.rejectFollowRequest);
userRouter.post("/follow/:id", authentication, validation(userIdSchema), FS.follow);
userRouter.delete("/follow/:id", authentication, validation(userIdSchema), FS.unfollow);
userRouter.get("/:id/followers", authentication, validation(userIdSchema), FS.getFollowers);
userRouter.get("/:id/following", authentication, validation(userIdSchema), FS.getFollowing);

export default userRouter;