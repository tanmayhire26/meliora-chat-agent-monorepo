import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { User, UserDocument, UserRole } from './user.schema';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  private readonly githubServiceUrl: string;

  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly config: ConfigService
  ) {
    this.githubServiceUrl =
      this.config.get<string>('GITHUB_SERVICE_URL') ||
      'http://localhost:3001/api';
  }

  async create(dto: CreateUserDto): Promise<User> {
    const user = new this.userModel(dto);
    return user.save();
  }

  async findAll(role?: UserRole, team?: string): Promise<User[]> {
    const filter: Record<string, unknown> = {};
    if (role) filter['role'] = role;
    if (team) filter['teams'] = team;
    return this.userModel.find(filter).exec();
  }

  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async findByGithubUsername(username: string): Promise<User | null> {
    return this.userModel.findOne({ github_username: username }).exec();
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.userModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async remove(id: string): Promise<void> {
    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException(`User ${id} not found`);
  }

  /**
   * Sync contributors from a GitHub repo — upserts users by github_username.
   */
  async syncFromGithub(owner: string, repo: string): Promise<User[]> {
    this.logger.log(`Syncing contributors from ${owner}/${repo}...`);

    const { data: contributors } = await axios.get(
      `${this.githubServiceUrl}/github/contributors/${owner}/${repo}`
    );

    const synced: User[] = [];
    for (const contributor of contributors) {
      const existing = await this.userModel
        .findOne({ github_username: contributor.login })
        .exec();

      if (existing) {
        existing.avatar_url = contributor.avatar_url;
        await existing.save();
        synced.push(existing);
      } else {
        const user = new this.userModel({
          name: contributor.login,
          email: `${contributor.login}@github.placeholder`,
          github_username: contributor.login,
          avatar_url: contributor.avatar_url,
          role: UserRole.DEVELOPER,
        });
        const saved = await user.save();
        synced.push(saved);
      }
    }

    this.logger.log(`Synced ${synced.length} contributors from ${owner}/${repo}`);
    return synced;
  }
}
