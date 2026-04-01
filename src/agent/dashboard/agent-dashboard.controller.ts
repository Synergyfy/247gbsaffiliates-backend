import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AgentDashboardService } from './agent-dashboard.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('agent-dashboard')
@ApiBearerAuth()
@Controller('agent/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.AGENT, UserRole.ADMIN)
export class AgentDashboardController {
  constructor(private readonly dashboardService: AgentDashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get main agent dashboard overview' })
  async getOverview(@Request() req) {
    return this.dashboardService.getOverview(req.user.userId);
  }
}
