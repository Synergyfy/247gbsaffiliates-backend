import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Task } from '../tasks/entities/task.entity';
import { ConsultantAvailability } from './entities/consultant-availability';
import { Transaction } from '../wallet/entities/transaction.entity';
import { DashboardController } from './dashboard/dashboard.controller';
import { DashboardService } from './dashboard/dashboard.service';
import { SessionsController } from './sessions/sessions.controller';
import { SessionsService } from './sessions/sessions.service';
import { EarningsController } from './earnings/earnings.controller';
import { EarningsService } from './earnings/earnings.service';
import { ProfileController } from './profile/profile.controller';
import { ProfileService } from './profile/profile.service';
import { UsersModule } from '../users/users.module';
import { WalletModule } from '../wallet/wallet.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Task, ConsultantAvailability, Transaction]),
    UsersModule,
    WalletModule,
  ],
  controllers: [
    DashboardController, 
    SessionsController, 
    EarningsController,
    ProfileController,
  ],
  providers: [
    DashboardService, 
    SessionsService, 
    EarningsService,
    ProfileService,
  ],
})
export class ConsultantModule {}
