import { hashSync } from "bcryptjs";
import * as DbService from "../../DB/service/DB.service.js";
import userModel from "../../DB/models/user.model.js";
import { deleteKey, expire, getValue, increment, setValue, ttl } from "../../DB/service/redis.service.js";
import { generate_otp, sendEmail } from "../../DB/service/sendEmail.js";
import { otpTemplate } from "../../utils/otp.template.js";

// type = "confirm" (تأكيد الإيميل) أو "reset" (نسيان الباسورد)
export const sendEmailOtp = async ({ email, type, subject } = {}) => {
  const lowerEmail = email.toLowerCase();
  const otpKey = `otp::${type}::${lowerEmail}`;
  const cooldownKey = `otp::cooldown::${type}::${lowerEmail}`;
  const maxKey = `otp::max::${type}::${lowerEmail}`;
  const blockKey = `otp::block::${type}::${lowerEmail}`;

  const blockTtl = await ttl(blockKey);
  if (blockTtl > 0) {
    throw new Error(`you are blocked for ${blockTtl} seconds`, { cause: 429 });
  }

  const cooldownTtl = await ttl(cooldownKey);
  if (cooldownTtl > 0) {
    throw new Error(`you can resend otp after ${cooldownTtl} seconds`, { cause: 429 });
  }

  const count = Number(await getValue(maxKey)) || 0;
  if (count >= 3) {
    await setValue({ key: blockKey, value: "1", ttl: 10 * 60 });
    await deleteKey(maxKey);
    throw new Error("you reached max otp requests, try again after 10 minutes", { cause: 429 });
  }

  // confirm: لازم اليوزر لسه مأكدش | reset: لازم يكون مأكد
  const user = await DbService.findOne({
    model: userModel,
    filter: { email: lowerEmail, isConfirmed: type === "reset" },
  });
  if (!user) {
    throw new Error("user not found or not in a valid state", { cause: 400 });
  }

  const otp = String(await generate_otp());
  await setValue({ key: otpKey, value: hashSync(otp, 10), ttl: 10 * 60 });
  await setValue({ key: cooldownKey, value: "1", ttl: 60 });

  await sendEmail({
    to: lowerEmail,
    subject: subject || "Verification Code",
    html: otpTemplate(otp),
  });

  await increment(maxKey);
  if (count === 0) await expire({ key: maxKey, ttl: 15 * 60 });

  return { user };
};