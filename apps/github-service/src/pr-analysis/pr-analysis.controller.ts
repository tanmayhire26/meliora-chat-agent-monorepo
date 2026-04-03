import { Controller, Get, Param, Query } from '@nestjs/common';
import { PrAnalysisService } from './pr-analysis.service';

@Controller('pr-analysis')
export class PrAnalysisController {
  constructor(private readonly prAnalysisService: PrAnalysisService) {}

  @Get('developer/:username')
  async getByDeveloper(
    @Param('username') username: string,
    @Query('since') since?: string,
    @Query('until') until?: string
  ) {
    return this.prAnalysisService.findByDeveloper(
      username,
      since ? new Date(since) : undefined,
      until ? new Date(until) : undefined
    );
  }

  @Get('developer/:username/summary')
  async getSummary(
    @Param('username') username: string,
    @Query('since') since?: string,
    @Query('until') until?: string
  ) {
    return this.prAnalysisService.getAggregateScores(
      username,
      since ? new Date(since) : undefined,
      until ? new Date(until) : undefined
    );
  }
}
