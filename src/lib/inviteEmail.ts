const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function inviteEmail({
  inviter,
  title,
  to,
  link,
}: {
  inviter: string;
  title: string;
  to: string;
  link: string;
}) {
  const font = "font-family:Arial,Helvetica,sans-serif";
  return {
    subject: `${inviter} invited you to edit “${title}”`,
    text: `${inviter} invited you to edit “${title}” on Chalk.

Open the file: ${link}

Sign in with ${to} to get access.
If you weren’t expecting this invite, you can ignore this email.`,
    html: `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;padding:32px 16px;${font}">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #e5e7eb;border-top:4px solid #FF4D6D;border-radius:8px">
      <tr><td style="padding:32px;color:#15161a">
        <p style="margin:0 0 24px;font-size:18px;font-weight:bold">Chalk</p>
        <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3">You’re invited to edit a file</h1>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4b5563">
          <strong>${esc(inviter)}</strong> invited you to edit <strong>${esc(title)}</strong>.
        </p>
        <a href="${esc(link)}" style="display:inline-block;background:#FF4D6D;color:#15161a;font-size:15px;font-weight:bold;text-decoration:none;padding:12px 24px;border-radius:6px">Open file</a>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6b7280">
          Sign in with <strong>${esc(to)}</strong> to get access.
        </p>
        <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#6b7280;word-break:break-all">
          Button not working? Copy this link:<br>${esc(link)}
        </p>
      </td></tr>
    </table>
    <p style="margin:16px 0 0;font-size:12px;color:#6b7280">If you weren’t expecting this invite, you can ignore this email.</p>
  </td></tr>
</table>`,
  };
}
