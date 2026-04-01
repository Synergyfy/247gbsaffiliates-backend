import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { LearningService } from './learning.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('learning')
@Controller('learning')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  @Get()
  @ApiOperation({ summary: 'Get learning resources', description: 'Returns learning resources optionally filtered by role.' })
  @ApiQuery({ name: 'role', required: false, description: 'Role filter, e.g., agent, account_manager, consultant' })
  @ApiResponse({ status: 200, description: 'List of resources' })
  findAll(@Query('role') role?: string) {
    return this.learningService.findAll(role);
  }

  @Post('seed')
  @Public()
  @ApiOperation({ summary: 'Seed initial learning resources', description: 'Populates the DB with static resources if empty.' })
  seedData() {
    return this.learningService.seedData();
  }
}
