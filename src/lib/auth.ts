import { resetEmail } from "@/lib/reset-email";
import { betterAuth } from "better-auth";
import { Pool } from "pg";
import nodemailer from "nodemailer";

const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export const auth = betterAuth({
  database: new Pool({ connectionString: process.env.DATABASE_URL }),
  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await mailer.sendMail({
        from: `"Chalk" <${process.env.GMAIL_USER}>`,
        to: user.email,
        subject: "Reset your Chalk password",
        text: `Reset your password: ${url}`,
        html: resetEmail(url),
      });
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
  onAPIError: {
    errorURL: "/login",
  },
});
