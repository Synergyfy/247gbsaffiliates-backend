import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { EarningsService } from './earnings.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('agent-earnings')
@ApiBearerAuth()
@Controller('agent/dashboard/earnings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.AGENT, UserRole.ADMIN)
export class EarningsController {
  constructor(private readonly earningsService: EarningsService) {}

  @Get()
  @ApiOperation({ summary: 'Get current wallet balance and recent transactions' })
  async getSummary(@Request() req) {
    return this.earningsService.getWalletSummary(req.user.userId);
  }

  @Get('monthly-overview')
  @ApiOperation({ summary: 'Get monthly task counts and earnings' })
  async getMonthlyStats(@Request() req) {
    return this.earningsService.getMonthlyStats(req.user.userId);
  }
}
