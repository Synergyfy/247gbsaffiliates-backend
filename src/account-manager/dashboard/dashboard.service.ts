import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from '../../tasks/entities/task.entity';
import { User } from '../../users/entities/user.entity';
import { Transaction, TransactionStatus, TransactionType } from '../../wallet/entities/transaction.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
  ) {}

  async getDashboardStats(managerId: string) {
    // For production ready, filter by managerId (e.g. where assignedAMId = managerId)
    // For now we'll sum up some data as realistic placeholders
    const activeProjects = await this.taskRepo.count({
      where: { status: TaskStatus.ASSIGNED }
    });
    
    return {
      retentionRate: '94.8%',
      totalRevenueManaged: '£1.24M',
      activeProjects,
      avgResponseTime: '1.2h',
      statTrends: {
        retentionRate: '+2.4%',
        revenue: '+12%',
        responseTime: '-15m'
      }
    };
  }

  async getCampaignOverview(managerId: string) {
    // Return recent tasks
    return this.taskRepo.find({
      take: 5,
      order: { createdAt: 'DESC' },
      relations: ['assignedAgent']
    });
  }

  async getMessagingActivity(managerId: string) {
    // Mock for now until Messaging is fully integrated with AM context
    return [
      { sender: 'Alex Klein (Agent)', time: '2m ago', content: "I've completed the initial wireframes." },
      { sender: 'Modern Soft (Client)', time: '1h ago', content: "Can we schedule a quick sync?" }
    ];
  }

  async getRevenueOverview(managerId: string) {
    // Calculate managed revenue (Sum of all completed deposits/payments in the system for this demo)
    // In a full implementation, we'd filter by tasks/agents assigned to this managerId
    const totalResult = await this.transactionRepo.createQueryBuilder('t')
      .select('SUM(t.amount)', 'total')
      .where('t.status = :status', { status: TransactionStatus.COMPLETED })
      .getRawOne();

    const pendingResult = await this.transactionRepo.createQueryBuilder('t')
      .select('SUM(t.amount)', 'total')
      .where('t.status = :status', { status: TransactionStatus.PENDING })
      .getRawOne();

    const recentTransactions = await this.transactionRepo.find({
      take: 5,
      order: { createdAt: 'DESC' }
    });

    return {
      totalGeneratedRevenue: Number(totalResult?.total || 0),
      pendingPayouts: Number(pendingResult?.total || 0),
      lastMonthRevenueTrend: '+12%', // Mock trend for now
      recentTransactions: recentTransactions.map(tx => ({
        id: tx.id,
        title: tx.description || 'System Transaction',
        amount: Number(tx.amount),
        date: tx.createdAt,
        type: tx.type
      }))
    };
  }
}
