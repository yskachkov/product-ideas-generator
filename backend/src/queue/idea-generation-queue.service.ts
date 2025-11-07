import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import Redis from 'ioredis';

export interface IdeaGenerationJobData {
  requestId: string;
  postsCount?: number;
  category?: string;
}

export interface IdeaGenerationJobProgress {
  stage: 'fetching' | 'generating' | 'completed';
  totalPosts?: number;
  processedPosts?: number;
  generatedIdeas?: number;
  errors?: string[];
}

@Injectable()
export class IdeaGenerationQueueService implements OnModuleInit {
  private readonly logger = new Logger(IdeaGenerationQueueService.name);
  private queue: Queue<IdeaGenerationJobData, any, string>;
  private connection: Redis;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const redisHost = this.configService.get('REDIS_HOST') || 'localhost';
    const redisPort = this.configService.get('REDIS_PORT') || 6379;
    const redisPassword = this.configService.get('REDIS_PASSWORD');

    this.connection = new Redis({
      host: redisHost,
      port: Number(redisPort),
      password: redisPassword || undefined,
      maxRetriesPerRequest: null,
    });

    this.queue = new Queue<IdeaGenerationJobData, any, string>(
      'idea-generation',
      {
        connection: this.connection,
      },
    );

    this.logger.log('IdeaGenerationQueue initialized');
  }

  async addJob(data: IdeaGenerationJobData): Promise<string> {
    const job = await this.queue.add('generate-ideas', data, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
    });

    this.logger.log(`Job ${job.id} added to queue for request ${data.requestId}`);
    return job.id!;
  }

  async getJobStatus(jobId: string) {
    const job = await this.queue.getJob(jobId);

    if (!job) {
      return {
        status: 'not_found',
        message: 'Job not found',
      };
    }

    const state = await job.getState();
    const progress = job.progress as IdeaGenerationJobProgress | undefined;

    if (state === 'completed') {
      return {
        status: 'completed',
        data: job.returnvalue,
        progress,
      };
    }

    if (state === 'failed') {
      return {
        status: 'failed',
        error: job.failedReason,
        progress,
      };
    }

    if (state === 'active') {
      return {
        status: 'processing',
        progress,
      };
    }

    return {
      status: state, // waiting, delayed, etc.
      progress,
    };
  }

  async removeJob(jobId: string): Promise<void> {
    const job = await this.queue.getJob(jobId);
    if (job) {
      await job.remove();
      this.logger.log(`Job ${jobId} removed`);
    }
  }

  getQueue(): Queue<IdeaGenerationJobData, any, string> {
    return this.queue;
  }
}