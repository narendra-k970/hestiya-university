import { Resend } from 'resend';
import prisma from '@/lib/prisma';

export type NotificationType =
  | 'EXAM_PASSED'
  | 'EXAM_FAILED'
  | 'CERTIFICATE_ISSUED'
  | 'ATTEMPTS_RESET'
  | 'GENERAL';

export interface NotifyLearnerParams {
  userId?: string | null;
  email?: string | null;
  learnerName?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
  emailSubject?: string;
  ctaLabel?: string;
}

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function buildAbsoluteUrl(pathOrUrl?: string | null): string {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  if (!pathOrUrl) return `${baseUrl}/dashboard`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${baseUrl}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBrandedEmailHtml(params: {
  learnerName: string;
  title: string;
  message: string;
  ctaLabel: string;
  ctaUrl: string;
  type: NotificationType;
}): string {
  const accentColor =
    params.type === 'EXAM_FAILED'
      ? '#b45309'
      : params.type === 'ATTEMPTS_RESET'
        ? '#1d4ed8'
        : '#15803d';

  return `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background-color:#f7f5f0;font-family:'Helvetica Neue',Arial,sans-serif;color:#1c1917;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
          <tr>
            <td align="center">
              <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e7e2d7;border-radius:16px;overflow:hidden;">
                <tr>
                  <td style="background-color:#132922;padding:24px 28px;border-bottom:3px solid #c4b797;">
                    <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#fcd34d;font-weight:700;">
                      Hestiya University
                    </p>
                    <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#ffffff;font-weight:700;">
                      ${escapeHtml(params.title)}
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:28px;">
                    <p style="margin:0 0 14px;font-size:15px;color:#44403c;">
                      Hello <strong>${escapeHtml(params.learnerName)}</strong>,
                    </p>
                    <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#292524;">
                      ${escapeHtml(params.message)}
                    </p>
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="border-radius:10px;background-color:${accentColor};">
                          <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;padding:12px 22px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;">
                            ${escapeHtml(params.ctaLabel)}
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 28px;background-color:#faf8f5;border-top:1px solid #e7e2d7;font-size:12px;color:#78716c;">
                    Hestiya University of Sustainability &amp; Supply Chain Governance • Automated Learner Alert
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

/**
 * Creates an in-app Notification in PostgreSQL and sends an automated email
 * via Resend (when RESEND_API_KEY is configured). Never throws on email failure.
 */
export async function notifyLearner(params: NotifyLearnerParams): Promise<{
  notificationId: string | null;
  emailSent: boolean;
}> {
  let notificationId: string | null = null;
  let emailSent = false;

  // 1. Save In-App Notification
  if (params.userId) {
    try {
      const created = await prisma.notification.create({
        data: {
          userId: params.userId,
          type: params.type,
          title: params.title,
          message: params.message,
          link: params.link || null,
        },
        select: { id: true },
      });
      notificationId = created.id;
    } catch (dbErr) {
      console.error('Failed to save in-app notification:', dbErr);
    }
  }

  // 2. Send Email via Resend (non-blocking)
  const recipientEmail = params.email?.trim();
  const resend = getResendClient();
  if (resend && recipientEmail) {
    try {
      const fromAddress =
        process.env.RESEND_FROM_EMAIL?.trim() || 'Hestiya University <onboarding@resend.dev>';
      const ctaUrl = buildAbsoluteUrl(params.link);
      const html = renderBrandedEmailHtml({
        learnerName: params.learnerName?.trim() || 'Learner',
        title: params.title,
        message: params.message,
        ctaLabel: params.ctaLabel || 'Open Learner Dashboard',
        ctaUrl,
        type: params.type,
      });

      const result = await resend.emails.send({
        from: fromAddress,
        to: recipientEmail,
        subject: params.emailSubject || `${params.title} — Hestiya University`,
        html,
      });

      if (!result.error) {
        emailSent = true;
      } else {
        console.warn('Resend email warning:', result.error);
      }
    } catch (emailErr) {
      console.warn('Resend email send failed (non-fatal):', emailErr);
    }
  }

  return { notificationId, emailSent };
}
