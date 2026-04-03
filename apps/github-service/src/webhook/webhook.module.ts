import { Module } from '@nestjs/common';
import { GithubModule } from '../github/github.module';
import { PrAnalysisModule } from '../pr-analysis/pr-analysis.module';
import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';

@Module({
  imports: [GithubModule, PrAnalysisModule],
  controllers: [WebhookController],
  providers: [WebhookService],
})
export class WebhookModule {}
