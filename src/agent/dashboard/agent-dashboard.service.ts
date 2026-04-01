import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from '../../tasks/entities/task.entity';
import { Wallet } from '../../wallet/entities/wallet.entity';
import { Transaction } from '../../wallet/entities/transaction.entity';

@Injectable()
export class AgentDashboardService {
  constructor(
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
    @InjectRepository(Wallet)
    private walletRepo: Repository<Wallet>,
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
  ) {}

  async getOverview(userId: string) {
    // 1. Current Balance
    const wallet = await this.walletRepo.findOne({ where: { userId } }) || { balance: 0 };

    // 2. Tasks Completed (Total)
    const totalCompleted = await this.taskRepo.count({
      where: { assignedAgentId: userId, status: TaskStatus.COMPLETED }
    });

    // 3. Task Feed (Latest Open Tasks)
    const taskFeed = await this.taskRepo.find({
      where: { status: TaskStatus.OPEN },
      take: 3,
      order: { createdAt: 'DESC' },
      relations: ['category']
    });

    // 4. Promotion Progress (Goal: 200 tasks for Manager)
    const goal = 200;
    const progress = Math.min(100, Math.round((totalCompleted / goal) * 100));

    // 5. Recent Activity (Last 3 transactions)
    const recentActivity = await this.transactionRepo.find({
      where: { walletId: (wallet as any).id },
      take: 3,
      order: { createdAt: 'DESC' }
    });

    return {
      stats: {
        balance: wallet.balance,
        tasksCompleted: totalCompleted,
        rating: 4.8, // Stubbed for now
        progress: `${progress}%`,
        rank: totalCompleted > 100 ? 'Elite Agent' : 'Starter Agent',
      },
      taskFeed,
      recentActivity: recentActivity.map(a => ({
        id: a.id,
        action: a.description,
        amount: a.amount,
        createdAt: a.createdAt
      }))
    };
  }
}
