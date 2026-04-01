import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';

@ApiTags('consultant-sessions')
@ApiBearerAuth()
@Controller('consultant/dashboard/sessions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CONSULTANT, UserRole.ADMIN)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get()
  @ApiOperation({ summary: 'List all upcoming consultations' })
  async getSessions(@Request() req) {
    return this.sessionsService.getUpcomingSessions(req.user.userId);
  }

  @Get('availability')
  @ApiOperation({ summary: 'Get weekly availability schedule' })
  async getAvailability(@Request() req) {
    return this.sessionsService.getAvailability(req.user.userId);
  }

  @Post('availability')
  @ApiOperation({ summary: 'Set or update weekly availability' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        slots: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              dayOfWeek: { type: 'number', example: 1, description: '0=Sun, 1=Mon ... 6=Sat' },
              startTime: { type: 'string', example: '09:00' },
              endTime: { type: 'string', example: '17:00' },
            }
          }
        }
      }
    }
  })
  async setAvailability(@Request() req, @Body('slots') slots: any[]) {
    return this.sessionsService.setAvailability(req.user.userId, slots);
  }
}
