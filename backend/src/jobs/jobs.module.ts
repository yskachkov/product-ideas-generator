import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { RedditModule } from '../reddit/reddit.module';
import { IdeasModule } from '../ideas/ideas.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';

@Module({
  imports: [RedditModule, IdeasModule, SubscriptionsModule],
  providers: [JobsService],
})
export class JobsModule {}
