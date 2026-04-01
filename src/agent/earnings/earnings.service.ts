import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { WalletService } from '../../wallet/wallet.service';
import { Task, TaskStatus } from '../../tasks/entities/task.entity';
import { Transaction, TransactionType, TransactionStatus } from '../../wallet/entities/transaction.entity';

@Injectable()
export class EarningsService {
  constructor(
    private walletService: WalletService,
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
  ) {}

  async getWalletSummary(userId: string) {
    const wallet = await this.walletService.findOneByUserId(userId);
    const transactions = await this.walletService.getTransactions(userId);
    
    return {
      balance: wallet.balance,
      currency: 'GBP',
      recentTransactions: transactions.slice(0, 5),
    };
  }

  async getMonthlyStats(userId: string) {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const tasksCompleted = await this.taskRepo.count({
      where: {
        assignedAgentId: userId,
        status: TaskStatus.COMPLETED,
        updatedAt: Between(startOfMonth, new Date()),
      },
    });

    const wallet = await this.walletService.findOneByUserId(userId);
    const earningsRaw = await this.transactionRepo.createQueryBuilder('t')
      .select('SUM(t.amount)', 'total')
      .where('t.walletId = :walletId', { walletId: wallet.id })
      .andWhere('t.status = :status', { status: TransactionStatus.COMPLETED })
      .andWhere('t.type IN (:...types)', { types: [TransactionType.DEPOSIT, TransactionType.PAYMENT] })
      .andWhere('t.createdAt >= :start', { start: startOfMonth })
      .getRawOne();

    const totalEarned = Number(earningsRaw?.total || 0);

    return {
      tasksCompleted,
      totalEarned,
      goals: {
        tasks: tasksCompleted > 0 ? `${Math.min(100, (tasksCompleted / 50) * 100).toFixed(0)}%` : '0%', // Target 50
        earnings: totalEarned > 0 ? `${Math.min(100, (totalEarned / 1500) * 100).toFixed(0)}%` : '0%', // Target £1500
      }
    };
  }
}
