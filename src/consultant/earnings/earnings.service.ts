import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from '../../tasks/entities/task.entity';
import { WalletService } from '../../wallet/wallet.service';
import { Transaction, TransactionStatus, TransactionType } from '../../wallet/entities/transaction.entity';

@Injectable()
export class EarningsService {
  constructor(
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
    private walletService: WalletService,
  ) {}

  async getEarningsSummary(userId: string) {
    const wallet = await this.walletService.findOneByUserId(userId);

    // Total earnings: all completed payments ever
    const totalRaw = await this.transactionRepo.createQueryBuilder('t')
      .select('SUM(t.amount)', 'total')
      .where('t.walletId = :walletId', { walletId: wallet.id })
      .andWhere('t.status = :status', { status: TransactionStatus.COMPLETED })
      .andWhere('t.type IN (:...types)', { types: [TransactionType.DEPOSIT, TransactionType.PAYMENT] })
      .getRawOne();

    // Pending payout: transactions still pending
    const pendingRaw = await this.transactionRepo.createQueryBuilder('t')
      .select('SUM(t.amount)', 'total')
      .where('t.walletId = :walletId', { walletId: wallet.id })
      .andWhere('t.status = :status', { status: TransactionStatus.PENDING })
      .getRawOne();

    // Completed sessions (consultancy tasks completed)
    const completedSessions = await this.taskRepo.count({
      where: {
        assignedAgentId: userId,
        isConsultancy: true,
        status: TaskStatus.COMPLETED,
      }
    });

    // Growth: compare this month vs last month
    const now = new Date();
    const startThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const thisMonthRaw = await this.transactionRepo.createQueryBuilder('t')
      .select('SUM(t.amount)', 'total')
      .where('t.walletId = :walletId', { walletId: wallet.id })
      .andWhere('t.status = :status', { status: TransactionStatus.COMPLETED })
      .andWhere('t.createdAt >= :start', { start: startThisMonth })
      .getRawOne();

    const lastMonthRaw = await this.transactionRepo.createQueryBuilder('t')
      .select('SUM(t.amount)', 'total')
      .where('t.walletId = :walletId', { walletId: wallet.id })
      .andWhere('t.status = :status', { status: TransactionStatus.COMPLETED })
      .andWhere('t.createdAt >= :start', { start: startLastMonth })
      .andWhere('t.createdAt < :end', { end: startThisMonth })
      .getRawOne();

    const thisMonth = Number(thisMonthRaw?.total || 0);
    const lastMonth = Number(lastMonthRaw?.total || 0);
    const growthPercent = lastMonth > 0 
      ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) 
      : 0;

    return {
      totalEarnings: Number(totalRaw?.total || 0),
      pendingPayout: Number(pendingRaw?.total || 0),
      completedSessions,
      growth: `${growthPercent >= 0 ? '+' : ''}${growthPercent}%`,
    };
  }
}
