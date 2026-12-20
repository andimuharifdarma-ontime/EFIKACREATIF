import nodemailer, { type Transporter } from "nodemailer";
import { appEnv, isSmtpConfigured } from "@/lib/env";

let cachedTransporter: Transporter | null = null;

function getMailTransporter(): Transporter | null {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = appEnv.smtpHost
      ? nodemailer.createTransport({
          host: appEnv.smtpHost,
          port: appEnv.smtpPort,
          secure: appEnv.smtpPort === 465,
          auth: {
            user: appEnv.smtpUser,
            pass: appEnv.smtpPass,
          },
        })
      : nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: appEnv.smtpUser,
            pass: appEnv.smtpPass,
          },
        });
  }
  return cachedTransporter;
}

export async function sendPasswordResetOtpEmail(params: {
  to: string;
  fullName: string;
  otp: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const transporter = getMailTransporter();
  if (!transporter) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const fromHeader = appEnv.smtpFrom.includes("<")
    ? appEnv.smtpFrom
    : `Efika Creative Studio <${appEnv.smtpFrom}>`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1c1c1e; background: #faf8f5; border-radius: 16px;">
      <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #ff4632; margin: 0 0 8px;">
        Efika Creative Studio
      </p>
      <h2 style="font-size: 20px; margin: 0 0 12px; color: #1c1c1e;">Kode Verifikasi Reset Kata Sandi</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #57534e; margin: 0 0 20px;">
        Halo <strong>${params.fullName}</strong>,<br/>
        Gunakan kode OTP 6 digit berikut untuk mengatur ulang kata sandi akun portal Efika Creative Anda:
      </p>
      <div style="background: #ffffff; border: 1px solid #e5dfd8; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 20px;">
        <span style="font-size: 30px; font-weight: 800; letter-spacing: 0.35em; color: #1c1c1e; font-variant-numeric: tabular-nums;">
          ${params.otp}
        </span>
      </div>
      <p style="font-size: 12.5px; line-height: 1.5; color: #78716c; margin: 0;">
        Kode ini berlaku selama <strong>15 menit</strong>. Demi keamanan, jangan bagikan kode ini kepada siapa pun.
        Jika Anda tidak meminta reset kata sandi, abaikan email ini.
      </p>
    </div>
  `.trim();

  await transporter.sendMail({
    from: fromHeader,
    to: params.to,
    subject: `[Efika Creative] Kode OTP Reset Kata Sandi: ${params.otp}`,
    text: `Halo ${params.fullName},\n\nKode OTP reset kata sandi Efika Creative Anda adalah: ${params.otp}\nBerlaku selama 15 menit. Jangan bagikan kode ini kepada siapa pun.`,
    html,
  });

  return { sent: true };
}
