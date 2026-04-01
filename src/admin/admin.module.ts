import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { TasksModule } from '../tasks/tasks.module';
import { WalletModule } from '../wallet/wallet.module';
import { VerificationModule } from '../verification/verification.module';
import { DashboardController } from './dashboard/dashboard.controller';
import { DashboardService } from './dashboard/dashboard.service';
import { AdminUsersController } from './users/admin-users.controller';
import { AdminUsersService } from './users/admin-users.service';
import { ReportsService } from './reports/reports.service';
import { ReportsController } from './reports/reports.controller';
import { ActivityLog } from './reports/entities/activity-log.entity';
import { VerificationRequest } from '../verification/entities/verification_request.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ActivityLog, VerificationRequest]),
    UsersModule, 
    TasksModule, 
    WalletModule, 
    VerificationModule
  ],
  controllers: [DashboardController, AdminUsersController, ReportsController],
  providers: [DashboardService, AdminUsersService, ReportsService],
})
export class AdminModule {}
