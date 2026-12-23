export function resetEmail(url: string) {
  const node = (label: string) =>
    `<td style="background:#18181b;border-radius:8px;padding:10px 14px;font-size:12px;font-weight:700;color:#f4f4f5">${label}</td>`;
  const arrow = `<td style="padding:0 8px;font-size:18px;color:#ffffff">&rarr;</td>`;

  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#000000" style="font-family:Segoe UI,Helvetica,Arial,sans-serif">
<tr><td align="center" style="padding:32px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#18181b" style="max-width:520px;border-radius:20px;overflow:hidden">
    <tr><td align="center" bgcolor="#ff4d6d" style="background:linear-gradient(135deg,#ff4d6d,#ffa45c 55%,#b36bff);padding:32px 16px">
      <p style="margin:0 0 20px;font-size:28px;font-weight:800;color:#ffffff">&#9998; Chalk</p>
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        ${node("Forgot")}${arrow}${node("Reset")}${arrow}${node("Sign in")}
      </tr></table>
    </td></tr>
    <tr><td align="center" style="padding:36px 28px">
      <div style="font-size:40px">&#128272;</div>
      <h1 style="margin:14px 0 10px;font-size:24px;color:#f4f4f5">Reset your password</h1>
      <p style="margin:0 0 26px;font-size:15px;line-height:1.6;color:#a1a1aa">Click the button to choose a new password. The link works once and expires in 1 hour.</p>
      <a href="${url}" style="display:inline-block;background:#ff4d6d;color:#16171b;font-size:15px;font-weight:700;text-decoration:none;padding:15px 34px;border-radius:12px">Set a new password</a>
    </td></tr>
    <tr><td align="center" style="padding:18px 28px;border-top:1px solid #2a2a2e;font-size:12px;line-height:1.6;color:#8b8b93">
      Didn't ask for this? Ignore this email and your password stays the same.<br>Your notes and diagrams in one workspace
    </td></tr>
  </table>
</td></tr>
</table>`;
}
