import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';

export interface CreateSubscriptionDto {
  categories: string[];
}

export interface UpdateSubscriptionDto {
  categories: string[];
}

@Injectable()
export class SubscriptionsService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async create(userId: string, dto: CreateSubscriptionDto) {
    // First, ensure user exists in our database
    const user = await this.prisma.user.findUnique({
      where: { supabaseId: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if subscription already exists
    const existing = await this.prisma.emailSubscription.findFirst({
      where: { userId: user.id },
    });

    if (existing) {
      // Update existing subscription
      return this.prisma.emailSubscription.update({
        where: { id: existing.id },
        data: {
          categories: dto.categories,
          active: true,
        },
      });
    }

    // Create new subscription
    return this.prisma.emailSubscription.create({
      data: {
        userId: user.id,
        categories: dto.categories,
        active: true,
      },
    });
  }

  async update(userId: string, dto: UpdateSubscriptionDto) {
    const user = await this.prisma.user.findUnique({
      where: { supabaseId: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const subscription = await this.prisma.emailSubscription.findFirst({
      where: { userId: user.id },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return this.prisma.emailSubscription.update({
      where: { id: subscription.id },
      data: {
        categories: dto.categories,
      },
    });
  }

  async getByUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { supabaseId: userId },
    });

    if (!user) {
      return null;
    }

    return this.prisma.emailSubscription.findFirst({
      where: { userId: user.id },
    });
  }

  async unsubscribe(token: string) {
    const subscription = await this.prisma.emailSubscription.findUnique({
      where: { unsubscribeToken: token },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return this.prisma.emailSubscription.update({
      where: { id: subscription.id },
      data: { active: false },
    });
  }

  async sendDailyDigests(): Promise<void> {
    const activeSubscriptions = await this.prisma.emailSubscription.findMany({
      where: { active: true },
      include: { user: true },
    });

    for (const subscription of activeSubscriptions) {
      try {
        // Get ideas matching user's categories from last 24 hours
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const ideas = await this.prisma.productIdea.findMany({
          where: {
            category: { in: subscription.categories },
            createdAt: { gte: yesterday },
          },
          orderBy: { score: 'desc' },
          take: 5,
        });

        if (ideas.length > 0) {
          await this.emailService.sendDailyDigest(
            subscription.user.email,
            ideas,
            subscription.unsubscribeToken,
          );
        }
      } catch (error) {
        console.error(
          `Error sending digest to ${subscription.user.email}:`,
          error,
        );
      }
    }
  }
}
