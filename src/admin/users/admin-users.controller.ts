import { Controller, Get, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AdminUsersService } from './admin-users.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole, UserStatus, VerificationStatus } from '../../users/entities/user.entity';
import { RequestStatus } from '../../verification/entities/verification_request.entity';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { UpdateVerificationStatusDto } from './dto/update-verification-status.dto';

@ApiTags('admin-users')
@ApiBearerAuth()
@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Get()
  @ApiOperation({ summary: 'List all users' })
  async getUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('role') role?: UserRole,
  ) {
    return this.adminUsersService.findAll(Number(page), Number(limit), search, role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single user details' })
  async getUser(@Param('id') id: string) {
    return this.adminUsersService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user account' })
  async deleteUser(@Param('id') id: string) {
    return this.adminUsersService.remove(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update a user account status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    return this.adminUsersService.updateStatus(id, dto.status);
  }

  @Patch(':id/verify')
  @ApiOperation({ summary: 'Update a user verification status' })
  async verifyUser(
    @Param('id') id: string,
    @Body() dto: UpdateVerificationStatusDto,
  ) {
    return this.adminUsersService.verifyUser(id, dto.status);
  }

  @Get('verification/requests')
  @ApiOperation({ summary: 'List all verification requests' })
  async getVerificationRequests() {
    return this.adminUsersService.getVerificationRequests();
  }

  @Patch('verification/requests/:id')
  @ApiOperation({ summary: 'Approve or Reject a verification request' })
  async updateVerificationRequest(
    @Param('id') id: string,
    @Body('status') status: RequestStatus,
    @Body('notes') notes?: string,
  ) {
    return this.adminUsersService.updateVerificationRequest(id, status, notes);
  }
}
