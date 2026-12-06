import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EMAIL_PROVIDER } from './application/ports/email-provider.port';
import { DevEmailProvider } from './infrastructure/dev-email.provider';
import { ObservabilityEmailProvider } from './infrastructure/observability-email.provider';
import { ResendEmailProvider } from './infrastructure/resend-email.provider';

@Module({
  providers: [
    DevEmailProvider,
    ResendEmailProvider,
    {
      provide: EMAIL_PROVIDER,
      inject: [ConfigService, DevEmailProvider, ResendEmailProvider],
      useFactory: (
        config: ConfigService,
        devEmailProvider: DevEmailProvider,
        resendEmailProvider: ResendEmailProvider,
      ) => {
        const provider = config.get<string>('email.provider') ?? 'dev';

        if (provider === 'dev') {
          return new ObservabilityEmailProvider(devEmailProvider, 'dev');
        }

        if (provider === 'resend') {
          return new ObservabilityEmailProvider(resendEmailProvider, 'resend');
        }

        throw new Error(`Unsupported email provider: ${provider}`);
      },
    },
  ],
  exports: [EMAIL_PROVIDER],
})
export class EmailModule {}
