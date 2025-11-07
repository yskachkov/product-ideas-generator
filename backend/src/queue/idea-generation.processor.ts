import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import {
  IdeaGenerationJobData,
  IdeaGenerationJobProgress,
} from './idea-generation-queue.service';
import { RedditService } from '../reddit/reddit.service';
import { IdeasService } from '../ideas/ideas.service';

@Processor('idea-generation')
export class IdeaGenerationProcessor extends WorkerHost {
  private readonly logger = new Logger(IdeaGenerationProcessor.name);

  constructor(
    private redditService: RedditService,
    private ideasService: IdeasService,
  ) {
    super();
  }

  async process(
    job: Job<IdeaGenerationJobData, any, string>,
  ): Promise<any> {
    const { requestId, postsCount = 30, category } = job.data;
    const categoryInfo = category ? ` (category: ${category})` : '';
    this.logger.log(`Processing job ${job.id} for request ${requestId}${categoryInfo}`);

    try {
      // Stage 1: Fetch Reddit posts
      await job.updateProgress({
        stage: 'fetching',
      } as IdeaGenerationJobProgress);

      const posts = await this.redditService.fetchPopularPosts(postsCount);
      await this.redditService.savePostsToDatabase(posts);

      this.logger.log(`Fetched ${posts.length} Reddit posts for job ${job.id}`);

      // Stage 2: Generate ideas
      await job.updateProgress({
        stage: 'generating',
        totalPosts: posts.length,
        processedPosts: 0,
        generatedIdeas: 0,
        errors: [],
      } as IdeaGenerationJobProgress);

      // Get unprocessed posts
      const unprocessedPosts = await this.redditService.getUnprocessedPosts(10);

      let successCount = 0;
      const errors: string[] = [];

      // Process posts one by one and update progress
      for (let i = 0; i < unprocessedPosts.length; i++) {
        const post = unprocessedPosts[i];

        try {
          // Generate idea with target category if specified
          await this.ideasService.generateIdeaFromPost(post, category);
          successCount++;

          // Update progress after each idea
          await job.updateProgress({
            stage: 'generating',
            totalPosts: unprocessedPosts.length,
            processedPosts: i + 1,
            generatedIdeas: successCount,
            errors: errors.slice(0, 3),
          } as IdeaGenerationJobProgress);

          this.logger.log(
            `Generated idea ${successCount}/${unprocessedPosts.length} for job ${job.id}${categoryInfo}`,
          );
        } catch (error) {
          const errorMessage = error?.message || 'Unknown error';
          errors.push(errorMessage);
          this.logger.error(
            `Error processing post ${post.id} in job ${job.id}:`,
            error,
          );

          // Update progress with error
          await job.updateProgress({
            stage: 'generating',
            totalPosts: unprocessedPosts.length,
            processedPosts: i + 1,
            generatedIdeas: successCount,
            errors: errors.slice(0, 3),
          } as IdeaGenerationJobProgress);
        }
      }

      // Stage 3: Completed
      await job.updateProgress({
        stage: 'completed',
        totalPosts: unprocessedPosts.length,
        processedPosts: unprocessedPosts.length,
        generatedIdeas: successCount,
        errors: errors.slice(0, 3),
      } as IdeaGenerationJobProgress);

      const result = {
        success: successCount > 0,
        message:
          successCount > 0
            ? `Successfully generated ${successCount} out of ${unprocessedPosts.length} ideas`
            : `Failed to generate ideas. ${errors.length > 0 ? errors[0] : 'Unknown error'}`,
        generated: successCount,
        total: unprocessedPosts.length,
        errors: errors.slice(0, 3),
      };

      this.logger.log(
        `Job ${job.id} completed: ${result.generated}/${result.total} ideas generated`,
      );

      return result;
    } catch (error) {
      this.logger.error(`Job ${job.id} failed:`, error);
      throw error;
    }
  }
}