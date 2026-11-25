import mongoose from "mongoose";
import { genderEnum, providerEnum, roleEnum } from "../../enum/user.enum.js";

const userSchema = new mongoose.Schema(
  {
    fname: {
      trim: true,
      minlength: 3,
      maxlength: 20,
      type: String,
      required: true,
    },
    lname: {
      trim: true,
      minlength: 3,
      maxlength: 20,
      type: String,
      required: true,
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      maxlength: 30,
    },
    email: {
      trim: true,
      lowercase: true,
      type: String,
      required: true,
      unique: true,
    },
    password: {
      trim: true,
      type: String,
      required: function () {
        return this.provider === providerEnum.system;
      },
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    age: {
      type: Number,
      min: 13,
      max: 100,
    },
    gender: {
      type: String,
      enum: Object.values(genderEnum),
      default: genderEnum.male,
    },
    profileImage: {
      type: String,
      default: "",
    },
    coverImages: {
      type: [String],
      default: [],
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(roleEnum),
      default: roleEnum.user,
    },
    provider: {
      type: String,
      enum: Object.values(providerEnum),
      default: providerEnum.system,
    },
    isConfirmed: {
      type: Boolean,
      default: false,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    followRequests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    changeCredentialAt: Date,
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.virtual("fullName").get(function () {
  return `${this.fname || ""} ${this.lname || ""}`.trim();
});
userSchema.index({ fname: 1, lname: 1 });

const userModel = mongoose.models.user || mongoose.model("user", userSchema);

export default userModel;