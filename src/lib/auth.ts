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
    requireEmailVerification: true,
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
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await mailer.sendMail({
        from: `"Chalk" <${process.env.GMAIL_USER}>`,
        to: user.email,
        subject: "Welcome to Chalk: Verify your email",
        text: `Welcome to Chalk. Verify your email: ${url}\n\nThis link expires in 1 hour.`,
        html: `
<div style="background:#f4f5f7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:538px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-top:4px solid #ff4d6d;border-radius:8px;padding:36px;">
    <p style="margin:0 0 32px;font-size:20px;font-weight:bold;color:#111318;">Chalk</p>
    <h1 style="margin:0 0 16px;font-size:24px;color:#111318;">Welcome to Chalk</h1>
    <p style="margin:0 0 28px;font-size:16px;line-height:1.5;color:#475063;">
      Verify your email to start using your notes and diagrams workspace.
    </p>
    <a href="${url}" style="display:inline-block;background:#ff4d6d;color:#111318;font-size:16px;font-weight:bold;text-decoration:none;padding:16px 27px;border-radius:6px;">
      Verify email
    </a>
    <p style="margin:28px 0 20px;font-size:14px;color:#6b7280;">This link expires in 1 hour.</p>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">
      Button not working? Copy this link:<br>
      <a href="${url}" style="color:#1155cc;word-break:break-all;">${url}</a>
    </p>
  </div>
  <p style="margin:20px 0 0;text-align:center;font-size:13px;color:#6b7280;">
    If you didn’t create a Chalk account, you can ignore this email.
  </p>
</div>`,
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
