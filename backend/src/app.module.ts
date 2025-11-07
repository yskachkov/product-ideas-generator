import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { RedditModule } from './reddit/reddit.module';
import { LlmModule } from './llm/llm.module';
import { IdeasModule } from './ideas/ideas.module';
import { EmailModule } from './email/email.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { JobsModule } from './jobs/jobs.module';
import { QueueModule } from './queue/queue.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    RedditModule,
    LlmModule,
    IdeasModule,
    EmailModule,
    SubscriptionsModule,
    JobsModule,
    QueueModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
