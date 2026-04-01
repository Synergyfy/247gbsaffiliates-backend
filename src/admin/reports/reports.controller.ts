import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('admin-reports')
@ApiBearerAuth()
@Controller('admin/dashboard/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Get overall system performance metrics' })
  async getMetrics() {
    return this.reportsService.getSystemMetrics();
  }

  @Get('activity')
  @ApiOperation({ summary: 'Get system activity log' })
  async getActivityLogs(@Query('limit') limit: number = 20) {
    return this.reportsService.getActivityLogs(Number(limit));
  }
}
