import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedditService } from '../reddit/reddit.service';
import { LlmService } from '../llm/llm.service';

@Injectable()
export class IdeasService {
  private readonly logger = new Logger(IdeasService.name);

  constructor(
    private prisma: PrismaService,
    private redditService: RedditService,
    private llmService: LlmService,
  ) {}

  async generateIdeaFromPost(post: any, targetCategory?: string): Promise<void> {
    // Generate product idea
    const ideaData = await this.llmService.generateProductIdea(
      post.title,
      post.content,
      post.subreddit,
      targetCategory,
    );

    // Score the idea
    const scoreData = await this.llmService.scoreProductIdea(ideaData);

    // Save to database
    await this.prisma.productIdea.create({
      data: {
        name: ideaData.name,
        pitch: ideaData.pitch,
        painPoint: ideaData.painPoint,
        targetAudience: ideaData.targetAudience,
        source: post.subreddit,
        sourceUrl: post.url,
        score: scoreData.score,
        category: ideaData.category,
        isNew: true,
      },
    });

    // Mark post as processed
    await this.redditService.markPostAsProcessed(post.id);

    this.logger.log(
      `Generated idea "${ideaData.name}" (${ideaData.category}) with score ${scoreData.score}`,
    );
  }

  async generateIdeasFromRedditPosts(): Promise<{ count: number; total: number; errors: string[] }> {
    this.logger.log('Starting idea generation from Reddit posts...');

    const unprocessedPosts = await this.redditService.getUnprocessedPosts(10);

    this.logger.log(`Found ${unprocessedPosts.length} unprocessed posts`);

    let successCount = 0;
    const errors: string[] = [];

    for (const post of unprocessedPosts) {
      try {
        await this.generateIdeaFromPost(post);
        successCount++;
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error';
        errors.push(errorMessage);
        this.logger.error(
          `Error processing post ${post.id}:`,
          error,
        );
      }
    }

    this.logger.log(`Idea generation completed: ${successCount}/${unprocessedPosts.length} successful`);

    return {
      count: successCount,
      total: unprocessedPosts.length,
      errors: errors.slice(0, 3), // Return only first 3 errors to avoid huge responses
    };
  }

  async getIdeas(category?: string) {
    const where = category ? { category } : {};

    return this.prisma.productIdea.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      take: 50,
    });
  }

  async markOldIdeasAsNotNew(): Promise<void> {
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

    await this.prisma.productIdea.updateMany({
      where: {
        isNew: true,
        createdAt: {
          lt: twoDaysAgo,
        },
      },
      data: {
        isNew: false,
      },
    });
  }
}
