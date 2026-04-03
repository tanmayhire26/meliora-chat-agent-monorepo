import {
  Controller,
  Post,
  Req,
  Headers,
  Logger,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';
import { WebhookService } from './webhook.service';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';

@Controller('webhook')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private readonly webhookService: WebhookService,
    private readonly config: ConfigService
  ) {}

  @Post('github')
  @HttpCode(HttpStatus.OK)
  async handleGithubWebhook(
    @Req() req: Request,
    @Headers('x-github-event') event: string,
    @Headers('x-hub-signature-256') signature: string
  ) {
    // Validate webhook signature if secret is configured
    const secret = this.config.get<string>('GITHUB_WEBHOOK_SECRET');
    if (secret && signature) {
      const body = JSON.stringify(req.body);
      const hmac = crypto.createHmac('sha256', secret);
      const digest = 'sha256=' + hmac.update(body).digest('hex');
      if (
        !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest))
      ) {
        this.logger.warn('Invalid webhook signature');
        throw new BadRequestException('Invalid signature');
      }
    }

    this.logger.log(`Received GitHub webhook: event=${event}`);

    // Only process pull_request events
    if (event !== 'pull_request') {
      return { message: `Event '${event}' ignored`, processed: false };
    }

    const payload = req.body;
    const action = payload.action;

    // Process on opened or synchronize (new commits pushed)
    if (action !== 'opened' && action !== 'synchronize') {
      return {
        message: `PR action '${action}' ignored`,
        processed: false,
      };
    }

    this.logger.log(
      `Processing PR #${payload.pull_request.number} (${action}) in ${payload.repository.full_name}`
    );

    // Fire-and-forget — respond to GitHub immediately
    this.webhookService
      .processPullRequest(payload)
      .catch((err) =>
        this.logger.error(`PR processing failed: ${err.message}`, err.stack)
      );

    return {
      message: 'PR analysis queued',
      processed: true,
      pr: payload.pull_request.number,
    };
  }
}
