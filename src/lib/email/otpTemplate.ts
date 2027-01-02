export interface OtpEmailTemplateParams {
  recipientName: string;
  otpCode: string;
  expiryMinutes?: number;
  role?: 'customer' | 'provider';
  purpose?: 'registration' | 'password_change';
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildOtpVerificationEmail(params: OtpEmailTemplateParams): {
  subject: string;
  html: string;
  text: string;
} {
  const safeName = escapeHtml((params.recipientName || 'there').trim().split(' ')[0] || 'there');
  const expiryMinutes = params.expiryMinutes || 10;
  const spacedOtp = params.otpCode.split('').join(' ');
  const isPasswordChange = params.purpose === 'password_change';
  const roleLabel = params.role === 'provider' ? 'Service Provider' : 'Customer';

  const subject = isPasswordChange
    ? `${params.otpCode} is your A to Z Services password change code`
    : `${params.otpCode} is your A to Z Services verification code`;

  const badgeText = isPasswordChange ? 'Password Security' : 'Email Verification';
  const headingText = isPasswordChange ? 'Confirm your password change' : 'Verify your email address';
  const introText = isPasswordChange
    ? `Hi <strong style="color:#0f172a;">${safeName}</strong>, we received a request to change the password on your A to Z Services account. Enter the 6-digit verification code below to set your new password:`
    : `Hi <strong style="color:#0f172a;">${safeName}</strong>, thank you for registering as a <strong style="color:#0f172a;">${roleLabel}</strong> on A to Z Services. Enter the 6-digit verification code below to activate your account:`;

  const text = [
    `Hi ${params.recipientName || 'there'},`,
    '',
    isPasswordChange
      ? `Use the 6-digit verification code below to confirm your password change on A to Z Services:`
      : `Welcome to A to Z Services! Use the 6-digit verification code below to verify your email address and activate your ${roleLabel} account:`,
    '',
    `    ${params.otpCode}`,
    '',
    `This code expires in ${expiryMinutes} minutes and can only be used once.`,
    '',
    `For your security, never share this code with anyone. If you did not request this, you can safely ignore this email.`,
    '',
    `— A to Z Services Team`,
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify your email — A to Z Services</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f1f5f9;padding:32px 12px;">
    <tr>
      <td align="center">
        <!-- Main Card -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background-color:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 12px 32px rgba(15,23,42,0.08);">
          
          <!-- Branded Navy Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a 0%,#174a7e 100%);background-color:#0f172a;padding:28px 28px 24px 28px;text-align:center;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 12px auto;">
                <tr>
                  <td style="width:52px;height:52px;border-radius:16px;background-color:#fbbf24;color:#0f172a;font-size:16px;font-weight:900;letter-spacing:-0.5px;text-align:center;vertical-align:middle;line-height:52px;">
                    A2Z
                  </td>
                </tr>
              </table>
              <div style="font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.3px;line-height:1.2;">
                A to Z Services
              </div>
              <div style="font-size:12px;font-weight:600;color:#cbd5e1;margin-top:4px;">
                Local Services &amp; Marketplace &middot; Andhra Pradesh
              </div>
            </td>
          </tr>

          <!-- Accent Gold Divider -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#f59e0b 0%,#10b981 50%,#174a7e 100%);background-color:#f59e0b;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding:32px 28px 24px 28px;">
              <div style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;font-size:11px;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;margin-bottom:14px;">
                ${badgeText}
              </div>

              <h1 style="margin:0 0 10px 0;font-size:22px;font-weight:800;color:#0f172a;letter-spacing:-0.3px;line-height:1.3;">
                ${headingText}
              </h1>

              <p style="margin:0 0 22px 0;font-size:14px;line-height:1.6;color:#475569;">
                ${introText}
              </p>

              <!-- OTP Display Box -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px 0;">
                <tr>
                  <td align="center" style="background-color:#fffbeb;border:2px dashed #f59e0b;border-radius:18px;padding:22px 16px;">
                    <div style="font-size:11px;font-weight:800;color:#92400e;text-transform:uppercase;letter-spacing:1.4px;margin-bottom:8px;">
                      Your One-Time Code
                    </div>
                    <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,Courier,monospace;font-size:34px;font-weight:900;letter-spacing:8px;color:#0f172a;line-height:1.2;">
                      ${spacedOtp}
                    </div>
                    <div style="margin-top:12px;">
                      <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#fef3c7;border:1px solid #fcd34d;color:#78350f;font-size:11px;font-weight:700;">
                        &#9201; Expires in ${expiryMinutes} minutes &middot; Single use only
                      </span>
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Security Notice -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;">
                <tr>
                  <td style="padding:14px 16px;font-size:12px;line-height:1.55;color:#475569;">
                    <strong style="color:#065f46;">&#128274; Security tip:</strong> Never share this verification code with anyone. The A to Z Services team will never call or message you asking for your OTP.
                  </td>
                </tr>
              </table>

              <p style="margin:20px 0 0 0;font-size:12px;line-height:1.55;color:#64748b;">
                If you didn&rsquo;t create an account with A to Z Services, you can safely ignore this email &mdash; no account will be activated.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;text-align:center;">
              <p style="margin:0 0 4px 0;font-size:12px;font-weight:700;color:#334155;">
                A to Z Services &middot; Trusted Local Services &amp; Marketplace
              </p>
              <p style="margin:0;font-size:11px;color:#94a3b8;">
                This is an automated security email. Please do not reply directly.
              </p>
            </td>
          </tr>

        </table>

        <!-- Sub-footer note -->
        <p style="margin:16px 0 0 0;font-size:11px;color:#94a3b8;text-align:center;">
          &copy; ${new Date().getFullYear()} A to Z Services. All rights reserved.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
}
