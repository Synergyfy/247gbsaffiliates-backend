import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

@ApiTags('account-manager')
@ApiBearerAuth()
@Controller('account-manager/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ACCOUNT_MANAGER, UserRole.ADMIN)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get overview stats for the account manager' })
  async getStats(@Request() req) {
    return this.dashboardService.getDashboardStats(req.user.userId);
  }

  @Get('campaigns')
  @ApiOperation({ summary: 'Get managed campaign overview' })
  async getCampaigns(@Request() req) {
    return this.dashboardService.getCampaignOverview(req.user.userId);
  }

  @Get('messaging-summary')
  @ApiOperation({ summary: 'Get summary of recent messages' })
  async getMessaging(@Request() req) {
    return this.dashboardService.getMessagingActivity(req.user.userId);
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Get revenue overview for the account manager' })
  async getRevenue(@Request() req) {
    return this.dashboardService.getRevenueOverview(req.user.userId);
  }
}
