import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentTasksController } from './tasks/agent-tasks.controller';
import { AgentTasksService } from './tasks/agent-tasks.service';
import { TasksModule } from '../tasks/tasks.module';
import { WalletModule } from '../wallet/wallet.module';
import { EarningsController } from './earnings/earnings.controller';
import { EarningsService } from './earnings/earnings.service';
import { AgentSettingsController } from './settings/agent-settings.controller';
import { AgentSettingsService } from './settings/agent-settings.service';
import { AgentDashboardController } from './dashboard/agent-dashboard.controller';
import { AgentDashboardService } from './dashboard/agent-dashboard.service';
import { UsersModule } from '../users/users.module';
import { Task } from '../tasks/entities/task.entity';
import { Transaction } from '../wallet/entities/transaction.entity';
import { Wallet } from '../wallet/entities/wallet.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, Transaction, Wallet]),
    TasksModule, 
    WalletModule,
    UsersModule,
  ],
  controllers: [
    AgentTasksController, 
    EarningsController, 
    AgentSettingsController,
    AgentDashboardController,
  ],
  providers: [
    AgentTasksService, 
    EarningsService, 
    AgentSettingsService,
    AgentDashboardService,
  ],
})
export class AgentModule {}
