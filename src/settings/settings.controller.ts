import { Controller, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('admin-settings')
@ApiBearerAuth()
@Controller('admin/dashboard/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all system settings' })
  async getSettings() {
    return this.settingsService.getAll();
  }

  @Patch(':key')
  @ApiOperation({ summary: 'Update a specific system setting' })
  async updateSetting(
    @Param('key') key: string,
    @Body('value') value: string,
  ) {
    return this.settingsService.setOne(key, value);
  }
}
