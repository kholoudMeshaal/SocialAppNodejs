import mongoose, { Schema, Types, type HydratedDocument, type Model } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum/user.enum.js";

export interface IUser {
   fname: string;
  lname: string;
  username?: string;
  email: string;
  password?: string;
  bio: string;
  age?: number;
  gender: GenderEnum;
  profileImage: string;
  coverImages: string[];
  phone?: string;
  role: RoleEnum;
  provider: ProviderEnum;
  isConfirmed: boolean;
  isPrivate: boolean;
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  followRequests: Types.ObjectId[];
  changeCredentialAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  fullName?: string; // virtual
}

export type UserDoc = HydratedDocument<IUser>;

const userSchema = new mongoose.Schema<IUser>({
    fname: { type: String, trim: true, minLength: 3, maxLength: 20, required: true },
    lname: { type: String, trim: true, minLength: 3, maxLength: 20, required: true },
    email: { type: String, trim: true, unique: true, required: true },
    password: { type: String, trim: true, required: true },
    gender: { type: String, enum: [GenderEnum.female, GenderEnum.male], default: GenderEnum.male },
    role: { type: String, enum: [RoleEnum.user, RoleEnum.admin], default: RoleEnum.user },
    phone: String,
    profileImage: String,
    isConfirmed: Boolean,
}, {
    timestamps: true,
    strictQuery: true
})

userSchema.virtual("fullName").get(function (this: IUser) {
  return `${this.fname || ""} ${this.lname || ""}`.trim();
});

userSchema.index({ fname: 1, lname: 1 });

const userModel =
  (mongoose.models.user as Model<IUser> | undefined) ||
  mongoose.model<IUser>("user", userSchema);

export default userModel;