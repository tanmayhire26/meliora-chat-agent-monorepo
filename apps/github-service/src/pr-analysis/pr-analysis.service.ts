import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PrAnalysis, PrAnalysisDocument } from './pr-analysis.schema';

@Injectable()
export class PrAnalysisService {
  private readonly logger = new Logger(PrAnalysisService.name);

  constructor(
    @InjectModel(PrAnalysis.name)
    private readonly prAnalysisModel: Model<PrAnalysisDocument>
  ) {}

  /** Store a new PR analysis result */
  async create(data: Partial<PrAnalysis>): Promise<PrAnalysis> {
    const created = new this.prAnalysisModel(data);
    this.logger.log(
      `Stored PR analysis for ${data.developer_github_username} — PR #${data.pr_number}`
    );
    return created.save();
  }

  /** Find all analyses for a developer, optionally filtered by date range */
  async findByDeveloper(
    username: string,
    since?: Date,
    until?: Date
  ): Promise<PrAnalysis[]> {
    const query: Record<string, unknown> = {
      developer_github_username: username,
    };
    if (since || until) {
      const dateFilter: Record<string, Date> = {};
      if (since) dateFilter['$gte'] = since;
      if (until) dateFilter['$lte'] = until;
      query['analyzed_at'] = dateFilter;
    }
    return this.prAnalysisModel
      .find(query)
      .sort({ analyzed_at: -1 })
      .exec();
  }

  /** Get aggregate scores for a developer over a time period */
  async getAggregateScores(
    username: string,
    since?: Date,
    until?: Date
  ): Promise<{
    username: string;
    total_prs: number;
    average_scores: Record<string, number>;
    trend: string;
  }> {
    const analyses = await this.findByDeveloper(username, since, until);

    if (analyses.length === 0) {
      return {
        username,
        total_prs: 0,
        average_scores: {},
        trend: 'no data',
      };
    }

    const scoreKeys = [
      'code_quality',
      'readability',
      'maintainability',
      'test_coverage_indication',
      'security',
      'performance',
      'documentation',
      'overall',
    ] as const;

    const averages: Record<string, number> = {};
    for (const key of scoreKeys) {
      const sum = analyses.reduce(
        (acc, a) => acc + ((a.scores?.[key] as number) ?? 0),
        0
      );
      averages[key] = Math.round(sum / analyses.length);
    }

    // Simple trend: compare first half vs second half overall scores
    let trend = 'stable';
    if (analyses.length >= 4) {
      const mid = Math.floor(analyses.length / 2);
      const recentAvg =
        analyses
          .slice(0, mid)
          .reduce((s, a) => s + (a.scores?.overall ?? 0), 0) / mid;
      const olderAvg =
        analyses
          .slice(mid)
          .reduce((s, a) => s + (a.scores?.overall ?? 0), 0) /
        (analyses.length - mid);
      if (recentAvg > olderAvg + 5) trend = 'improving';
      else if (recentAvg < olderAvg - 5) trend = 'declining';
    }

    return {
      username,
      total_prs: analyses.length,
      average_scores: averages,
      trend,
    };
  }
}
