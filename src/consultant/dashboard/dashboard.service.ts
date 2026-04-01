import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Task, TaskStatus } from '../../tasks/entities/task.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
  ) {}

  async getOverview(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return null;

    // 1. Active Sessions (Consultancy tasks with status NOT COMPLETED/CANCELLED)
    const activeSessions = await this.taskRepo.count({
      where: { 
        assignedAgentId: userId, 
        isConsultancy: true,
        status: TaskStatus.ACCEPTED 
      }
    });

    // 2. Upcoming Calls (Next 5)
    const upcomingCalls = await this.taskRepo.find({
      where: {
        assignedAgentId: userId,
        isConsultancy: true,
        scheduledAt: MoreThanOrEqual(new Date())
      },
      order: { scheduledAt: 'ASC' },
      take: 5,
      relations: ['client']
    });

    // 3. Calendar Data (All sessions for current month)
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const calendar = await this.taskRepo.find({
      where: {
        assignedAgentId: userId,
        isConsultancy: true,
        scheduledAt: MoreThanOrEqual(start)
      },
      order: { scheduledAt: 'ASC' }
    });

    return {
      profile: {
        hourlyRate: user.hourlyRate || 0,
        strategicImpactScore: user.strategicImpactScore || 0,
        verificationStatus: user.verificationStatus,
      },
      stats: {
        activeSessions,
        nextSession: upcomingCalls[0]?.scheduledAt || 'N/A',
      },
      upcomingCalls: upcomingCalls.map(c => ({
        id: c.id,
        title: c.title,
        clientName: c.client ? `${c.client.firstName || ''} ${c.client.lastName || ''}`.trim() : 'Private Client',
        clientRole: 'Client',
        scheduledAt: c.scheduledAt,
      })),
      calendar: calendar.map(c => ({
        day: new Date(c.scheduledAt).getDate(),
        title: c.title,
      }))
    };
  }
}
