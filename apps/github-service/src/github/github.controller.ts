import { Controller, Get, Param, Query } from '@nestjs/common';
import { GithubService } from './github.service';

@Controller('github')
export class GithubController {
  constructor(private readonly githubService: GithubService) {}

  @Get('repos/:username')
  async getRepos(@Param('username') username: string) {
    return this.githubService.getRepositories(username);
  }

  @Get('commits/:owner/:repo')
  async getCommits(
    @Param('owner') owner: string,
    @Param('repo') repo: string,
    @Query('author') author?: string,
    @Query('since') since?: string,
    @Query('until') until?: string
  ) {
    return this.githubService.getCommits(owner, repo, author, since, until);
  }

  @Get('contributions/:username')
  async getContributions(@Param('username') username: string) {
    return this.githubService.getContributions(username);
  }

  @Get('pr/:owner/:repo/:prNumber')
  async getPullRequest(
    @Param('owner') owner: string,
    @Param('repo') repo: string,
    @Param('prNumber') prNumber: number
  ) {
    return this.githubService.getPullRequest(owner, repo, prNumber);
  }

  @Get('pr/:owner/:repo/:prNumber/files')
  async getPrFiles(
    @Param('owner') owner: string,
    @Param('repo') repo: string,
    @Param('prNumber') prNumber: number
  ) {
    return this.githubService.getPullRequestFiles(owner, repo, prNumber);
  }

  @Get('contributors/:owner/:repo')
  async getContributors(
    @Param('owner') owner: string,
    @Param('repo') repo: string
  ) {
    return this.githubService.getRepoContributors(owner, repo);
  }
}
