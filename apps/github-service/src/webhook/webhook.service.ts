import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { GithubService } from '../github/github.service';
import { PrAnalysisService } from '../pr-analysis/pr-analysis.service';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);
  private readonly aiServiceUrl: string;

  constructor(
    private readonly githubService: GithubService,
    private readonly prAnalysisService: PrAnalysisService,
    private readonly config: ConfigService
  ) {
    this.aiServiceUrl =
      this.config.get<string>('AI_SERVICE_URL') || 'http://localhost:8000';
  }

  /**
   * Full pipeline: PR event → extract diffs → call AI service → store result.
   */
  async processPullRequest(payload: {
    pull_request: {
      number: number;
      title: string;
      body?: string;
      html_url: string;
      user?: { login: string };
    };
    repository: { full_name: string };
  }): Promise<void> {
    const pr = payload.pull_request;
    const [owner, repo] = payload.repository.full_name.split('/');
    const author = pr.user?.login || 'unknown';

    this.logger.log(
      `Fetching files for PR #${pr.number} in ${owner}/${repo}...`
    );

    // 1. Get PR file changes from GitHub
    const files = await this.githubService.getPullRequestFiles(
      owner,
      repo,
      pr.number
    );

    // 2. Get full diff
    let diff = '';
    try {
      diff = await this.githubService.getPullRequestDiff(
        owner,
        repo,
        pr.number
      );
    } catch (err) {
      this.logger.warn(`Could not fetch full diff: ${err}`);
    }

    // 3. Call AI service for analysis
    this.logger.log(`Sending PR #${pr.number} to AI service for analysis...`);
    const analysisPayload = {
      pr_number: pr.number,
      repo: payload.repository.full_name,
      author,
      title: pr.title,
      description: pr.body || '',
      files: files.map((f) => ({
        filename: f.filename,
        status: f.status,
        additions: f.additions,
        deletions: f.deletions,
        patch: f.patch,
      })),
      diff: diff.substring(0, 15000), // Truncate large diffs
    };

    const { data: analysis } = await axios.post(
      `${this.aiServiceUrl}/api/v1/analyze-pr`,
      analysisPayload
    );

    // 4. Store analysis result in MongoDB
    await this.prAnalysisService.create({
      developer_github_username: author,
      pr_number: pr.number,
      repo: payload.repository.full_name,
      pr_title: pr.title,
      pr_url: pr.html_url,
      scores: analysis.scores,
      summary: analysis.summary,
      strengths: analysis.strengths || [],
      improvements: analysis.improvements || [],
      analyzed_at: new Date(),
    });

    this.logger.log(
      `✅ PR #${pr.number} analysis complete — overall score: ${analysis.scores.overall}`
    );
  }
}
