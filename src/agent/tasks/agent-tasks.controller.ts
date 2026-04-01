import { Controller, Get, Post, Param, Query, Request, UseGuards } from '@nestjs/common';
import { AgentTasksService } from './agent-tasks.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

@ApiTags('agent-tasks')
@ApiBearerAuth()
@Controller('agent/dashboard/tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.AGENT, UserRole.ADMIN)
export class AgentTasksController {
  constructor(private readonly agentTasksService: AgentTasksService) {}

  @Get('available')
  @ApiOperation({ summary: 'List all available tasks for the agent' })
  async getAvailable(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('category') categoryId?: string,
  ) {
    return this.agentTasksService.getAvailableTasks(Number(page), Number(limit), search, categoryId);
  }

  @Get('mine')
  @ApiOperation({ summary: 'List tasks assigned to the current agent' })
  async getMine(@Request() req) {
    return this.agentTasksService.getMyTasks(req.user.userId);
  }

  @Post(':id/accept')
  @ApiOperation({ summary: 'Accept an available task' })
  async accept(@Param('id') id: string, @Request() req) {
    return this.agentTasksService.acceptTask(req.user.userId, id);
  }
}
