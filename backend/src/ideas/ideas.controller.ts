import { Controller, Get, Post, Query, UseGuards, Param } from '@nestjs/common';
import { IdeasService } from './ideas.service';
import { AuthGuard } from '../auth/auth.guard';
import { IdeaGenerationQueueService } from '../queue/idea-generation-queue.service';

@Controller('ideas')
@UseGuards(AuthGuard)
export class IdeasController {
  constructor(
    private ideasService: IdeasService,
    private queueService: IdeaGenerationQueueService,
  ) {}

  @Get()
  async getIdeas(@Query('category') category?: string) {
    return this.ideasService.getIdeas(category);
  }

  @Post('generate')
  async generateIdeas(@Query('category') category?: string) {
    // Generate a unique request ID
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Add job to queue for background processing
    const jobId = await this.queueService.addJob({
      requestId,
      postsCount: 30,
      category: category && category !== 'all' ? category : undefined,
    });

    return {
      success: true,
      message: category && category !== 'all'
        ? `Generating ${category} ideas in background`
        : 'Idea generation started in background',
      jobId,
      requestId,
    };
  }

  @Get('generate/status/:jobId')
  async getGenerationStatus(@Param('jobId') jobId: string) {
    return this.queueService.getJobStatus(jobId);
  }
}
