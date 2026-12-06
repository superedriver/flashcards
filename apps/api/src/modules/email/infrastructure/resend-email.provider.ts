import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

import { EmailProviderPort } from '../application/ports/email-provider.port';
import { EmailMessage } from '../application/types/email-message.type';

@Injectable()
export class ResendEmailProvider implements EmailProviderPort {
  private readonly resend: Resend;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    const apiKey = config.get<string>('email.resendApiKey') ?? '';
    this.resend = new Resend(apiKey);
    this.from = config.get<string>('email.from') ?? '';
  }

  async send(message: EmailMessage): Promise<void> {
    const { error } = await this.resend.emails.send({
      from: this.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    if (error) {
      throw new Error(`Resend error: ${error.message}`);
    }
  }
}
