import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, SyncGithubDto } from './dto/user.dto';
import { UserRole } from './user.schema';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  async findAll(
    @Query('role') role?: UserRole,
    @Query('team') team?: string
  ) {
    return this.usersService.findAll(role, team);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Get('github/:username')
  async findByGithub(@Param('username') username: string) {
    return this.usersService.findByGithubUsername(username);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Post('sync-github')
  async syncGithub(@Body() dto: SyncGithubDto) {
    return this.usersService.syncFromGithub(dto.owner, dto.repo);
  }
}
