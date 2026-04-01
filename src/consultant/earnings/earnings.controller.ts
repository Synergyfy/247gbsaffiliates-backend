import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { EarningsService } from './earnings.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('consultant-earnings')
@ApiBearerAuth()
@Controller('consultant/dashboard/earnings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CONSULTANT, UserRole.ADMIN)
export class EarningsController {
  constructor(private readonly earningsService: EarningsService) {}

  @Get()
  @ApiOperation({ summary: 'Get consultant earnings summary' })
  async getEarnings(@Request() req) {
    return this.earningsService.getEarningsSummary(req.user.userId);
  }
}
