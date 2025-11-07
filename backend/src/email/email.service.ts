import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { ProductIdea } from '@prisma/client';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resend: Resend;
  private fromEmail: string;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    if (!apiKey) {
      throw new Error('Missing RESEND_API_KEY');
    }
    this.resend = new Resend(apiKey);
    this.fromEmail = this.configService.get<string>('RESEND_FROM_EMAIL') || 'noreply@example.com';
  }

  async sendDailyDigest(
    toEmail: string,
    ideas: ProductIdea[],
    unsubscribeToken: string,
  ): Promise<void> {
    const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:5173';

    const html = this.buildDigestHtml(ideas, unsubscribeToken, frontendUrl);

    try {
      await this.resend.emails.send({
        from: this.fromEmail,
        to: toEmail,
        subject: `Your Daily Product Ideas - ${new Date().toLocaleDateString()}`,
        html,
      });

      this.logger.log(`Sent daily digest to ${toEmail}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${toEmail}:`, error);
      throw error;
    }
  }

  private buildDigestHtml(
    ideas: ProductIdea[],
    unsubscribeToken: string,
    frontendUrl: string,
  ): string {
    const ideasHtml = ideas
      .map(
        (idea) => `
      <div style="background: #f9fafb; padding: 20px; margin-bottom: 20px; border-radius: 8px; border-left: 4px solid #0ea5e9;">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
          <h2 style="margin: 0; color: #111827; font-size: 20px;">${idea.name}</h2>
          <span style="background: #0ea5e9; color: white; padding: 4px 12px; border-radius: 12px; font-size: 14px; font-weight: 600;">
            ${idea.score}/100
          </span>
        </div>
        <p style="color: #4b5563; margin: 10px 0;">${idea.pitch}</p>
        <div style="margin: 10px 0;">
          <strong style="color: #374151;">Pain Point:</strong>
          <p style="color: #6b7280; margin: 5px 0;">${idea.painPoint}</p>
        </div>
        ${
          idea.targetAudience
            ? `
        <div style="margin: 10px 0;">
          <strong style="color: #374151;">Target Audience:</strong>
          <p style="color: #6b7280; margin: 5px 0;">${idea.targetAudience}</p>
        </div>
        `
            : ''
        }
        <div style="margin-top: 10px; font-size: 12px; color: #9ca3af;">
          <span style="background: #dbeafe; color: #1e40af; padding: 2px 8px; border-radius: 4px; margin-right: 8px;">
            ${idea.category}
          </span>
          <span>Source: r/${idea.source}</span>
        </div>
      </div>
    `,
      )
      .join('');

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">IdeaGen</h1>
    <p style="color: #e0f2fe; margin: 10px 0 0 0;">Your Daily Product Ideas</p>
  </div>

  <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
    <p style="font-size: 16px; color: #374151;">
      Hi there! Here are today's top product ideas generated from real Reddit discussions:
    </p>

    ${ideasHtml}

    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
      <a href="${frontendUrl}/dashboard" style="display: inline-block; background: #0ea5e9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
        View All Ideas
      </a>
    </div>

    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #9ca3af;">
      <p>
        <a href="${frontendUrl}/unsubscribe/${unsubscribeToken}" style="color: #6b7280; text-decoration: none;">
          Unsubscribe
        </a>
        from these emails
      </p>
    </div>
  </div>
</body>
</html>
    `.trim();
  }
}
