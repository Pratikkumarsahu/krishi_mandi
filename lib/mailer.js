import nodemailer from "nodemailer";

/**
 * Escape special HTML characters before interpolating user input into email templates.
 */
function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Build the HTML email template in Krishi Mandi brand colors using inline CSS only.
 */
export function buildOtpEmailHtml(name, otp, purpose = "verify-email") {
  const isReset = purpose === "reset-password";
  const safeName = escapeHtml(String(name || "Farmer").trim() || "Farmer");
  const safeOtp = escapeHtml(otp);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${isReset ? "Reset your Krishi Mandi password" : "Verify your Krishi Mandi email"}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#FBF6E9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1D1C14;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #C2C8C1;">
          <!-- Forest Green Header -->
          <tr>
            <td style="background-color:#0F2E1D;padding:28px 24px;text-align:center;">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:700;color:#FFFFFF;letter-spacing:-0.3px;">
                Krishi Mandi
              </p>
              <p style="margin:6px 0 0 0;font-size:12px;font-weight:600;color:#F2B33D;letter-spacing:0.6px;text-transform:uppercase;">
                Bharat Agri-Market
              </p>
            </td>
          </tr>

          <!-- Warm Cream / Light Content Body -->
          <tr>
            <td style="background-color:#FBF6E9;padding:28px 24px;">
              <p style="margin:0 0 12px 0;font-size:16px;line-height:24px;font-weight:600;color:#0F2E1D;">
                Namaste ${safeName},
              </p>
              <p style="margin:0 0 20px 0;font-size:15px;line-height:22px;color:#424843;">
                ${isReset ? "Use the 6-digit reset code below to set a new password for your Krishi Mandi account:" : "Use the 6-digit verification code below to verify your email and activate your Krishi Mandi account:"}
              </p>

              <!-- Big Monospace Harvest-Gold OTP on Forest Green -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
                <tr>
                  <td align="center">
                    <div style="display:inline-block;background-color:#0F2E1D;border:2px solid #F2B33D;border-radius:12px;padding:14px 28px;font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:700;letter-spacing:8px;color:#F2B33D;">
                      ${safeOtp}
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px 0;font-size:14px;line-height:20px;font-weight:600;color:#0F2E1D;">
                This code is valid for 10 minutes.
              </p>
              <p style="margin:0;font-size:13px;line-height:20px;color:#424843;">
                ${isReset ? "If you didn't request a password reset, please ignore this email. Your account stays safe." : "If you didn't sign up for Krishi Mandi, please ignore this email."}
              </p>
            </td>
          </tr>

          <!-- Subtle Footer -->
          <tr>
            <td style="background-color:#EFEAE0;padding:14px 24px;text-align:center;font-size:12px;color:#424843;">
              Krishi Mandi India • Live Mandi Rates &amp; Selling Insights
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Build plain-text fallback email for clients that disable HTML rendering.
 */
export function buildOtpEmailText(name, otp, purpose = "verify-email") {
  const isReset = purpose === "reset-password";
  const safeName = String(name || "Farmer").trim() || "Farmer";
  return [
    "Krishi Mandi - Bharat Agri-Market",
    "",
    `Namaste ${safeName},`,
    "",
    isReset
      ? "Use the 6-digit reset code below to set a new password for your Krishi Mandi account:"
      : "Use the 6-digit code below to verify your Krishi Mandi email address:",
    "",
    `Verification Code: ${otp}`,
    "",
    "This code is valid for 10 minutes.",
    isReset
      ? "If you didn't request a password reset, please ignore this email."
      : "If you didn't sign up for Krishi Mandi, please ignore this email.",
  ].join("\n");
}

/**
 * Send a 6-digit verification OTP email using Nodemailer Gmail SMTP.
 * Always wraps errors and returns `{ sent, error, messageId, devFallbackLogged }`
 * instead of throwing. Logs OTP to server console in non-production on failure.
 */
export async function sendOtpEmail(to, name, otp, purpose = "verify-email") {
  const isReset = purpose === "reset-password";
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_APP_PASSWORD?.trim();
  const from = process.env.EMAIL_FROM?.trim() || (user ? `Krishi Mandi <${user}>` : "");
  const isDev = process.env.NODE_ENV !== "production";

  if (!user || !pass) {
    if (isDev) {
      console.warn(
        `[DEV OTP] Gmail credentials missing (EMAIL_USER / EMAIL_APP_PASSWORD). OTP for ${to}: ${otp}`
      );
    }
    return {
      sent: false,
      error: "Email service is not configured right now.",
      devFallbackLogged: isDev,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user,
        pass,
      },
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject: isReset
        ? `${otp} is your Krishi Mandi password reset code`
        : `${otp} is your Krishi Mandi verification code`,
      text: buildOtpEmailText(name, otp, purpose),
      html: buildOtpEmailHtml(name, otp, purpose),
    });

    return {
      sent: true,
      messageId: info.messageId || null,
      error: null,
      devFallbackLogged: false,
    };
  } catch (error) {
    console.error("Failed to send OTP email:", error?.message || error);

    if (isDev) {
      console.warn(
        `[DEV OTP] Email send failed for ${to}. Use OTP: ${otp}`
      );
    }

    return {
      sent: false,
      error: "Unable to send verification email right now. Please try again shortly.",
      devFallbackLogged: isDev,
    };
  }
}
