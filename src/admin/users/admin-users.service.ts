import { Injectable } from '@nestjs/common';
import { UsersService } from '../../users/users.service';
import { UserStatus, VerificationStatus } from '../../users/entities/user.entity';
import { VerificationService } from '../../verification/verification.service';
import { RequestStatus } from '../../verification/entities/verification_request.entity';

@Injectable()
export class AdminUsersService {
  constructor(
    private usersService: UsersService,
    private verificationService: VerificationService,
  ) {}

  async findAll(page: number = 1, limit: number = 10, search?: string, role?: any) {
    const [users, total] = await this.usersService.findAll(page, limit, role, search);
    return {
      items: users.map(u => ({
        id: u.id,
        name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
        role: u.role,
        status: u.status,
        email: u.email,
        createdAt: u.createdAt,
      })),
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    return this.usersService.findOne(id);
  }

  async remove(id: string) {
    return this.usersService.remove(id);
  }

  async updateStatus(userId: string, status: UserStatus) {
    return this.usersService.update(userId, { status });
  }

  async verifyUser(userId: string, status: VerificationStatus) {
     return this.usersService.update(userId, { verificationStatus: status });
  }

  async getVerificationRequests() {
    return this.verificationService.findAll();
  }

  async updateVerificationRequest(id: string, status: RequestStatus, notes?: string) {
    return this.verificationService.updateStatus(id, status, notes);
  }
}
