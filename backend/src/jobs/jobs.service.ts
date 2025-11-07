import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RedditService } from '../reddit/reddit.service';
import { IdeasService } from '../ideas/ideas.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  constructor(
    private redditService: RedditService,
    private ideasService: IdeasService,
    private subscriptionsService: SubscriptionsService,
  ) {}

  // Fetch Reddit posts every 3 hours
  @Cron('0 */3 * * *') // Every 3 hours
  async fetchRedditPosts() {
    this.logger.log('Starting Reddit posts fetch job...');
    try {
      const posts = await this.redditService.fetchPopularPosts(30);
      await this.redditService.savePostsToDatabase(posts);
      this.logger.log('Reddit posts fetch job completed successfully');
    } catch (error) {
      this.logger.error('Reddit posts fetch job failed:', error);
    }
  }

  // Generate product ideas from unprocessed posts every 3 hours
  @Cron('15 */3 * * *') // 15 minutes after fetching posts
  async generateProductIdeas() {
    this.logger.log('Starting product ideas generation job...');
    try {
      const result = await this.ideasService.generateIdeasFromRedditPosts();
      this.logger.log(
        `Product ideas generation job completed: ${result.count}/${result.total} successful`,
      );
      if (result.errors.length > 0) {
        this.logger.warn('Some ideas failed to generate:', result.errors);
      }
    } catch (error) {
      this.logger.error('Product ideas generation job failed:', error);
    }
  }

  // Send daily email digests at 9 AM UTC
  @Cron('0 9 * * *') // Every day at 9 AM UTC
  async sendDailyDigests() {
    this.logger.log('Starting daily email digests job...');
    try {
      await this.subscriptionsService.sendDailyDigests();
      this.logger.log('Daily email digests job completed successfully');
    } catch (error) {
      this.logger.error('Daily email digests job failed:', error);
    }
  }

  // Mark old ideas as not new (run daily)
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async markOldIdeasAsNotNew() {
    this.logger.log('Starting mark old ideas job...');
    try {
      await this.ideasService.markOldIdeasAsNotNew();
      this.logger.log('Mark old ideas job completed successfully');
    } catch (error) {
      this.logger.error('Mark old ideas job failed:', error);
    }
  }
}
