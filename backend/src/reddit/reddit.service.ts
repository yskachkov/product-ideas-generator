import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Snoowrap from 'snoowrap';
import { PrismaService } from '../prisma/prisma.service';

export interface RedditPostData {
  id: string;
  subreddit: string;
  title: string;
  content: string;
  url?: string;
  author?: string;
  upvotes: number;
  numComments: number;
  createdAt: Date;
}

@Injectable()
export class RedditService {
  private readonly logger = new Logger(RedditService.name);
  private reddit: Snoowrap;

  // Popular subreddits where people share problems
  private readonly TARGET_SUBREDDITS = [
    'SaaS',
    'Entrepreneur',
    'startups',
    'smallbusiness',
    'digitalnomad',
    'productivity',
    'webdev',
    'programming',
  ];

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    this.reddit = new Snoowrap({
      userAgent: this.configService.get<string>('REDDIT_USER_AGENT') || 'ProductIdeasGenerator/1.0',
      clientId: this.configService.get<string>('REDDIT_CLIENT_ID') || '',
      clientSecret: this.configService.get<string>('REDDIT_CLIENT_SECRET') || '',
      username: this.configService.get<string>('REDDIT_USERNAME') || '',
      password: this.configService.get<string>('REDDIT_PASSWORD') || '',
    });
  }

  async fetchPopularPosts(limit = 25): Promise<RedditPostData[]> {
    const posts: RedditPostData[] = [];

    for (const subredditName of this.TARGET_SUBREDDITS) {
      try {
        this.logger.log(`Fetching posts from r/${subredditName}`);
        const subreddit = this.reddit.getSubreddit(subredditName);
        const hotPosts = await subreddit.getHot({ limit: Math.floor(limit / this.TARGET_SUBREDDITS.length) });

        for (const post of hotPosts) {
          posts.push({
            id: post.id,
            subreddit: subredditName,
            title: post.title,
            content: post.selftext || '',
            url: post.url,
            author: post.author?.name,
            upvotes: post.ups,
            numComments: post.num_comments,
            createdAt: new Date(post.created_utc * 1000),
          });
        }
      } catch (error) {
        this.logger.error(`Error fetching from r/${subredditName}:`, error);
      }
    }

    return posts;
  }

  async savePostsToDatabase(posts: RedditPostData[]): Promise<void> {
    for (const post of posts) {
      try {
        const engagement = this.calculateEngagement(post);

        await this.prisma.redditPost.upsert({
          where: { redditId: post.id },
          create: {
            redditId: post.id,
            subreddit: post.subreddit,
            title: post.title,
            content: post.content,
            url: post.url,
            author: post.author,
            upvotes: post.upvotes,
            numComments: post.numComments,
            engagement,
            createdAt: post.createdAt,
          },
          update: {
            upvotes: post.upvotes,
            numComments: post.numComments,
            engagement,
          },
        });
      } catch (error) {
        this.logger.error(`Error saving post ${post.id}:`, error);
      }
    }

    this.logger.log(`Saved ${posts.length} posts to database`);
  }

  private calculateEngagement(post: RedditPostData): number {
    // Simple engagement score: weighted sum of upvotes and comments
    return post.upvotes * 0.7 + post.numComments * 2.5;
  }

  async getUnprocessedPosts(limit = 10) {
    return this.prisma.redditPost.findMany({
      where: { processed: false },
      orderBy: { engagement: 'desc' },
      take: limit,
    });
  }

  async markPostAsProcessed(postId: string) {
    return this.prisma.redditPost.update({
      where: { id: postId },
      data: {
        processed: true,
        processedAt: new Date(),
      },
    });
  }
}
