import { randomInt } from "node:crypto";
import nodemailer, { type SendMailOptions } from "nodemailer";
import { EMAIL_USER, EMAIL_PASS } from "../../config/config.service.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
});

interface EmailInput {
  to: string;
  subject: string;
  html?: string;
  attachments?: SendMailOptions["attachments"];
}

export const sendEmail = async ({ to, subject, html = "", attachments = [] }: EmailInput) => {
  return await transporter.sendMail({
    from: `"kholoud" <${EMAIL_USER}>`,
    to,
    subject,
    html,
    attachments,
  });
};

export const generate_otp = async (): Promise<string> => {
  return randomInt(100000, 1000000).toString();
};