import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { SubscriptionsService, CreateSubscriptionDto, UpdateSubscriptionDto } from './subscriptions.service';
import { AuthGuard } from '../auth/auth.guard';

interface AuthenticatedRequest extends Request {
  user: {
    sub: string;
    [key: string]: any;
  };
}

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) {}

  @Post()
  @UseGuards(AuthGuard)
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateSubscriptionDto) {
    return this.subscriptionsService.create(req.user.sub, dto);
  }

  @Patch()
  @UseGuards(AuthGuard)
  update(@Req() req: AuthenticatedRequest, @Body() dto: UpdateSubscriptionDto) {
    return this.subscriptionsService.update(req.user.sub, dto);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  getMySubscription(@Req() req: AuthenticatedRequest) {
    return this.subscriptionsService.getByUser(req.user.sub);
  }

  @Delete(':token')
  unsubscribe(@Param('token') token: string) {
    return this.subscriptionsService.unsubscribe(token);
  }
}
