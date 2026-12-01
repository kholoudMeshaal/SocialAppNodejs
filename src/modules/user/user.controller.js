import { Router } from "express";
import * as US from "./user.services.js";
import { authentication, optionalAuthentication } from "../../connection/middleware/authentication.js";
import { validation } from "../../connection/middleware/validation.js";
import { multerLocal } from "../../connection/middleware/multer.js";
import { multerEnum } from "../../enum/multer.enum.js";
import {
  signUpSchema, confirmEmailSchema, resendOtpSchema,
  forgetPasswordSchema, resetPasswordSchema,refreshTokenSchema, signInSchema , logOutSchema,
  sharedProfileSchema,
  updateProfileSchema,
  userIdSchema,
  privacySchema,
  searchSchema,
  suggestionsSchema
} from "./user.validation.js";

import * as FS from "./user.follow.service.js";
import * as SS from "./user.search.service.js";

const userRouter = Router();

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

userRouter.get("/profile", authentication, US.getProfile);
userRouter.patch("/updateProfile", authentication, validation(updateProfileSchema), US.updateProfile);
userRouter.get("/sharedProfile/:id", optionalAuthentication, validation(sharedProfileSchema), US.sharedProfile);

userRouter.patch("/privacy", authentication, validation(privacySchema), US.updatePrivacy);

// الطلبات (لازم قبل /:id عشان "requests" ما تتفهمش كـ id)
userRouter.get("/follow/requests", authentication, FS.getFollowRequests);
userRouter.patch("/follow/requests/:id/accept", authentication, validation(userIdSchema), FS.acceptFollowRequest);
userRouter.delete("/follow/requests/:id", authentication, validation(userIdSchema), FS.rejectFollowRequest);
userRouter.get("/search", authentication, validation(searchSchema), SS.searchUsers);
userRouter.get("/suggestions", authentication, validation(suggestionsSchema), SS.getSuggestions);


userRouter.post("/follow/:id", authentication, validation(userIdSchema), FS.follow);
userRouter.delete("/follow/:id", authentication, validation(userIdSchema), FS.unfollow);

userRouter.get("/:id/followers", authentication, validation(userIdSchema), FS.getFollowers);
userRouter.get("/:id/following", authentication, validation(userIdSchema), FS.getFollowing);

userRouter.get("/profile", authentication, US.getProfile);

export default userRouter;