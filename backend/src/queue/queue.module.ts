import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { IdeaGenerationQueueService } from './idea-generation-queue.service';
import { IdeaGenerationProcessor } from './idea-generation.processor';
import { RedditModule } from '../reddit/reddit.module';
import { IdeasModule } from '../ideas/ideas.module';

@Module({
  imports: [
    ConfigModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST') || 'localhost',
          port: Number(configService.get('REDIS_PORT')) || 6379,
          password: configService.get('REDIS_PASSWORD') || undefined,
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue({
      name: 'idea-generation',
    }),
    RedditModule,
    forwardRef(() => IdeasModule),
  ],
  providers: [IdeaGenerationQueueService, IdeaGenerationProcessor],
  exports: [IdeaGenerationQueueService],
})
export class QueueModule {}