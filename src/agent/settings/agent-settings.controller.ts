import { Controller, Get, Patch, Body, Request, UseGuards } from '@nestjs/common';
import { AgentSettingsService } from './agent-settings.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('agent-settings')
@ApiBearerAuth()
@Controller('agent/dashboard/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.AGENT, UserRole.ADMIN)
export class AgentSettingsController {
  constructor(private readonly agentSettingsService: AgentSettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get current agent profile and preferences' })
  async getSettings(@Request() req) {
    return this.agentSettingsService.getAgentProfile(req.user.userId);
  }

  @Patch()
  @ApiOperation({ summary: 'Update agent profile and notifications' })
  async updateSettings(@Request() req, @Body() data: any) {
    return this.agentSettingsService.updateAgentSettings(req.user.userId, data);
  }
}
