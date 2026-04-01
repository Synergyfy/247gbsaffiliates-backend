import { Injectable } from '@nestjs/common';
import { UsersService } from '../../users/users.service';
import { TasksService } from '../../tasks/tasks.service';
import { WalletService } from '../../wallet/wallet.service';

@Injectable()
export class DashboardService {
  constructor(
    private usersService: UsersService,
    private tasksService: TasksService,
    private walletService: WalletService,
  ) {}

  async getStats() {
    const totalUsers = await this.usersService.countAll();
    const activeTasks = await this.tasksService.countActive();
    const recentUsers = await this.usersService.findRecent(5);
    const totalRevenue = await this.walletService.getTotalRevenue();

    return {
      totalUsers,
      activeTasks,
      totalRevenue,
      recentUsers: recentUsers.map(u => ({
        id: u.id,
        name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
        role: u.role,
        status: u.status,
        email: u.email,
        createdAt: u.createdAt,
      })),
      systemAlerts: [
        { severity: 'info', message: 'Platform is operating normally.' }
      ]
    };
  }
}
