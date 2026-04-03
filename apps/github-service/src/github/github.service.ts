import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Octokit } from '@octokit/rest';

@Injectable()
export class GithubService {
  private readonly logger = new Logger(GithubService.name);
  private readonly octokit: Octokit;
  private readonly useFakeData: boolean;

  constructor(private readonly config: ConfigService) {
    this.octokit = new Octokit({
      auth: this.config.get<string>('GITHUB_TOKEN'),
    });
    this.useFakeData = this.config.get<string>('USE_FAKE_DATA') === 'true' || this.config.get<boolean>('USE_FAKE_DATA') === true;
  }

  /** List repositories for a user */
  async getRepositories(username: string) {
    if (this.useFakeData) {
      this.logger.log(`[FAKE DATA] getRepositories called for ${username}`);
      return [
        {
          name: 'meliora-ai',
          full_name: `${username}/meliora-ai`,
          description: 'AI engineering platform',
          language: 'TypeScript',
          stars: 42,
          forks: 5,
          updated_at: new Date().toISOString(),
          html_url: `https://github.com/${username}/meliora-ai`,
          private: false,
        }
      ];
    }

    const { data } = await this.octokit.repos.listForUser({
      username,
      sort: 'updated',
      per_page: 100,
    });
    return data.map((r) => ({
      name: r.name,
      full_name: r.full_name,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      updated_at: r.updated_at,
      html_url: r.html_url,
      private: r.private,
    }));
  }

  /** List commits for a repo, optionally filtered by author and date */
  async getCommits(
    owner: string,
    repo: string,
    author?: string,
    since?: string,
    until?: string
  ) {
    if (this.useFakeData) {
      this.logger.log(`[FAKE DATA] getCommits called for ${owner}/${repo}`);
      return Array.from({ length: 5 }).map((_, i) => ({
        sha: `fake-sha-${i}`,
        message: `feat: implement fake feature ${i}`,
        author: author || owner,
        date: new Date().toISOString(),
        url: `https://github.com/${owner}/${repo}/commit/fake-sha-${i}`,
        additions: 120 + i * 10,
        deletions: 20 + i * 5,
      }));
    }

    const { data } = await this.octokit.repos.listCommits({
      owner,
      repo,
      author,
      since,
      until,
      per_page: 100,
    });
    return data.map((c) => ({
      sha: c.sha,
      message: c.commit.message,
      author: c.commit.author?.name,
      date: c.commit.author?.date,
      url: c.html_url,
      additions: (c.stats as { additions?: number })?.additions ?? 0,
      deletions: (c.stats as { deletions?: number })?.deletions ?? 0,
    }));
  }

  /** Get contribution stats for a user across all repos */
  async getContributions(username: string) {
    if (this.useFakeData) {
      this.logger.log(`[FAKE DATA] getContributions called for ${username}`);
      return {
        username,
        total_commits: 450,
        total_additions: 12500,
        total_deletions: 3200,
        repos_analyzed: 1,
        repo_stats: [{ repo: `${username}/meliora-ai`, commits: 450, additions: 12500, deletions: 3200 }],
      };
    }

    const repos = await this.getRepositories(username);
    let totalCommits = 0;
    let totalAdditions = 0;
    let totalDeletions = 0;
    const repoStats: {
      repo: string;
      commits: number;
      additions: number;
      deletions: number;
    }[] = [];

    for (const repo of repos.slice(0, 10)) {
      // Limit to top 10 recently updated repos
      try {
        const [owner, repoName] = repo.full_name.split('/');
        const { data: contributors } =
          await this.octokit.repos.getContributorsStats({
            owner,
            repo: repoName,
          });

        if (Array.isArray(contributors)) {
          const userStats = contributors.find(
            (c: { author?: { login?: string } }) =>
              c.author?.login?.toLowerCase() === username.toLowerCase()
          );
          if (userStats && 'weeks' in userStats) {
            const weeks = userStats.weeks as {
              a: number;
              d: number;
              c: number;
            }[];
            const commits = weeks.reduce((sum, w) => sum + w.c, 0);
            const additions = weeks.reduce((sum, w) => sum + w.a, 0);
            const deletions = weeks.reduce((sum, w) => sum + w.d, 0);
            totalCommits += commits;
            totalAdditions += additions;
            totalDeletions += deletions;
            repoStats.push({
              repo: repo.full_name,
              commits,
              additions,
              deletions,
            });
          }
        }
      } catch (err) {
        this.logger.warn(`Failed to get stats for ${repo.full_name}: ${err}`);
      }
    }

    return {
      username,
      total_commits: totalCommits,
      total_additions: totalAdditions,
      total_deletions: totalDeletions,
      repos_analyzed: repoStats.length,
      repo_stats: repoStats,
    };
  }

  /** Get the full diff text for a PR */
  async getPullRequestDiff(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<string> {
    if (this.useFakeData) {
      this.logger.log(`[FAKE DATA] getPullRequestDiff called for ${owner}/${repo}#${prNumber}`);
      return `diff --git a/src/main.ts b/src/main.ts
index e69de29..d95f3ad 100644
--- a/src/main.ts
+++ b/src/main.ts
@@ -0,0 +1,5 @@
+function optimizedAnalysis() {
+  // Mock highly optimized PR
+  console.log("Improved performance and test coverage");
+  return true;
+}
+optimizedAnalysis();`;
    }

    const { data } = await this.octokit.pulls.get({
      owner,
      repo,
      pull_number: prNumber,
      mediaType: { format: 'diff' },
    });
    return data as unknown as string;
  }

  /** Get changed files for a PR with patches */
  async getPullRequestFiles(owner: string, repo: string, prNumber: number) {
    if (this.useFakeData) {
      this.logger.log(`[FAKE DATA] getPullRequestFiles called for ${owner}/${repo}#${prNumber}`);
      return [
        {
          filename: 'src/main.ts',
          status: 'added',
          additions: 6,
          deletions: 0,
          patch: '@@ -0,0 +1,6 @@\\n+function optimizedAnalysis() {\\n+  // Mock highly optimized PR\\n+  console.log("Improved performance and test coverage");\\n+  return true;\\n+}\\n+optimizedAnalysis();',
        }
      ];
    }

    const { data } = await this.octokit.pulls.listFiles({
      owner,
      repo,
      pull_number: prNumber,
      per_page: 100,
    });
    return data.map((f) => ({
      filename: f.filename,
      status: f.status,
      additions: f.additions,
      deletions: f.deletions,
      patch: f.patch,
    }));
  }

  /** Get PR details */
  async getPullRequest(owner: string, repo: string, prNumber: number) {
    if (this.useFakeData) {
      this.logger.log(`[FAKE DATA] getPullRequest called for ${owner}/${repo}#${prNumber}`);
      return {
        number: prNumber,
        title: 'Add fake optimized analysis pipeline',
        body: 'This is a mocked PR body simulating a successful feature integration.',
        author: owner,
        state: 'open',
        created_at: new Date().toISOString(),
        merged_at: null,
        html_url: `https://github.com/${owner}/${repo}/pull/${prNumber}`,
      };
    }

    const { data } = await this.octokit.pulls.get({
      owner,
      repo,
      pull_number: prNumber,
    });
    return {
      number: data.number,
      title: data.title,
      body: data.body,
      author: data.user?.login,
      state: data.state,
      created_at: data.created_at,
      merged_at: data.merged_at,
      html_url: data.html_url,
    };
  }

  /** List contributors for a repo */
  async getRepoContributors(owner: string, repo: string) {
    if (this.useFakeData) {
      this.logger.log(`[FAKE DATA] getRepoContributors called for ${owner}/${repo}`);
      return [
        {
          login: owner,
          avatar_url: `https://avatars.githubusercontent.com/${owner}`,
          contributions: 150,
          html_url: `https://github.com/${owner}`,
        },
        {
          login: 'fake-colleague',
          avatar_url: `https://avatars.githubusercontent.com/fake-colleague`,
          contributions: 80,
          html_url: `https://github.com/fake-colleague`,
        }
      ];
    }

    const { data } = await this.octokit.repos.listContributors({
      owner,
      repo,
      per_page: 100,
    });
    return data.map((c) => ({
      login: c.login,
      avatar_url: c.avatar_url,
      contributions: c.contributions,
      html_url: c.html_url,
    }));
  }
}
