import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { Task, TaskStatus } from '../../tasks/entities/task.entity';
import { ConsultantAvailability } from '../entities/consultant-availability';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
    @InjectRepository(ConsultantAvailability)
    private availabilityRepo: Repository<ConsultantAvailability>,
  ) {}

  async getUpcomingSessions(userId: string) {
    const sessions = await this.taskRepo.find({
      where: {
        assignedAgentId: userId,
        isConsultancy: true,
        scheduledAt: MoreThanOrEqual(new Date()),
      },
      order: { scheduledAt: 'ASC' },
      relations: ['client'],
    });

    const now = new Date();
    const endOfWeek = new Date();
    endOfWeek.setDate(now.getDate() + (7 - now.getDay())); // up to Sunday

    const thisWeekCount = await this.taskRepo.count({
      where: {
        assignedAgentId: userId,
        isConsultancy: true,
        scheduledAt: MoreThanOrEqual(now),
        // scheduledAt: LessThanOrEqual(endOfWeek),
      }
    });

    return {
      sessions: sessions.map(s => ({
        id: s.id,
        topic: s.title,
        client: s.client ? `${s.client.firstName || ''} ${s.client.lastName || ''}`.trim() : 'Private Client',
        time: s.scheduledAt,
        status: s.status === TaskStatus.ACCEPTED ? 'Confirmed' : 'Pending', // confirmed if accepted
      })),
      thisWeekCount,
    };
  }

  async setAvailability(userId: string, slots: any[]) {
    // Clear and replace weekly schedule strategy
    await this.availabilityRepo.delete({ userId });

    const newSlots = slots.map(slot => this.availabilityRepo.create({
      userId,
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
    }));

    return this.availabilityRepo.save(newSlots);
  }

  async getAvailability(userId: string) {
    return this.availabilityRepo.find({
      where: { userId },
      order: { dayOfWeek: 'ASC', startTime: 'ASC' }
    });
  }
}
