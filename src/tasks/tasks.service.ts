import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { Task, TaskStatus, TaskType } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { CreateTaskFromCentralDto } from './dto/create-task-from-central.dto';
import { FindTasksQueryDto } from './dto/find-tasks.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/entities/user.entity';
import { OnModuleInit } from '@nestjs/common';

@Injectable()
export class TasksService implements OnModuleInit {
  private readonly logger = new Logger(TasksService.name);
  private centralUrl: string;

  constructor(
    @InjectRepository(Task)
    private tasksRepo: Repository<Task>,
    private usersService: UsersService,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    this.centralUrl = this.configService.get<string>('MCOM_CENTRAL_URL') || 'http://localhost:3010/api/v1';
  }
  
  async onModuleInit() {
    // Seeding disabled as per user instruction. Ready for manual seeding later.
    // await this.seedTasks();
  }

  private async seedTasks() {
    const count = await this.tasksRepo.count();
    if (count === 0) {
      const tasks = [
        { title: 'Write 5 Product Descriptions', description: 'Detailed descriptions needed for new product lineup.', budget: 25, icon: 'description', estimatedTime: '45m' },
        { title: 'Translate Support Email Template', description: 'Localization for the EU market.', budget: 12, icon: 'translate', estimatedTime: '30m' },
        { title: 'Audit 10 User Comments', description: 'Moderation task for community guidelines.', budget: 35, icon: 'rate_review', estimatedTime: '1h' },
        { title: 'Data Entry - Q4 Sales', description: 'Entering historical sales data into CRM.', budget: 18.5, icon: 'table_view', estimatedTime: '45m' },
        { title: 'Logo Design Feedback', description: 'Provide critique on brand refresh concepts.', budget: 15, icon: 'palette', estimatedTime: '20m' },
        { title: 'Social Media Post Plan', description: 'Create a 30-day content calendar.', budget: 40, icon: 'share', estimatedTime: '2h' },
      ];
      
      for (const t of tasks) {
        await this.tasksRepo.save(this.tasksRepo.create({
          ...t,
          status: TaskStatus.OPEN,
          type: TaskType.ONE_TIME,
        }));
      }
      this.logger.log('Sample tasks seeded.');
    }
  }
  
  async countActive(): Promise<number> {
    return this.tasksRepo.count({
      where: [
        { status: TaskStatus.OPEN },
        { status: TaskStatus.ASSIGNED },
        { status: TaskStatus.ACCEPTED },
      ],
    });
  }

  async create(userId: string, createTaskDto: CreateTaskDto) {
    // Sanitize: empty UI inputs for UUID fields must be treated as null
    if (createTaskDto.assignedAgentId === '') {
      createTaskDto.assignedAgentId = null;
    }

    const task = this.tasksRepo.create({
      ...createTaskDto,
      clientId: userId,
    });
    return this.tasksRepo.save(task);
  }

  async createFromCentral(dto: CreateTaskFromCentralDto) {
    const task = this.tasksRepo.create({
      ...dto,
      status: TaskStatus.OPEN,
    });
    return this.tasksRepo.save(task);
  }

  async findAll(query: FindTasksQueryDto) {
    const { page = 1, limit = 10, search, status, assignedAgentId } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (assignedAgentId) where.assignedAgentId = assignedAgentId;
    if (search) where.title = Like(`%${search}%`);

    const [items, total] = await this.tasksRepo.findAndCount({
      where,
      take: limit,
      skip,
      order: { createdAt: 'DESC' },
      relations: ['client', 'assignedAgent', 'category'],
    });

    return {
      items,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const task = await this.tasksRepo.findOne({
      where: { id },
      relations: ['client', 'assignedAgent'],
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async assign(id: string, agentId: string) {
    const task = await this.findOne(id);
    if (task.status !== TaskStatus.OPEN && task.status !== TaskStatus.DECLINED) {
       // Allow re-assignment if declined
      throw new BadRequestException('Task is not open for assignment');
    }

    const agent = await this.usersService.findOne(agentId);
    if (agent.role === UserRole.ADMIN) {
      throw new ForbiddenException('Cannot assign tasks to another Admin');
    }

    task.assignedAgent = agent;
    task.assignedAgentId = agentId;
    task.status = TaskStatus.ASSIGNED;
    
    const savedTask = await this.tasksRepo.save(task);
    this.notifyCentral(savedTask);
    return savedTask;
  }

  async respondToTask(id: string, userId: string, response: 'accept' | 'decline') {
    const task = await this.findOne(id);
    
    if (response === 'accept') {
      // Allow accepting if explicitly assigned to you, OR if it's currently unassigned (OPEN/ACTIVE)
      const isClaimable = task.status === TaskStatus.OPEN || task.status === TaskStatus.ACTIVE;
      const isAssignedToMe = task.assignedAgentId === userId && task.status === TaskStatus.ASSIGNED;

      if (!isClaimable && !isAssignedToMe) {
        throw new ForbiddenException('Task is not available for claim or not assigned to you');
      }

      task.status = TaskStatus.ACCEPTED;
      task.assignedAgentId = userId;
    } else {
      // Decline logic remains strict: must be assigned to you
      if (task.assignedAgentId !== userId) {
        throw new ForbiddenException('You are not assigned to this task');
      }
      if (task.status !== TaskStatus.ASSIGNED) {
        throw new BadRequestException('Task is not in ASSIGNED state');
      }
      task.status = TaskStatus.DECLINED; 
    }

    const savedTask = await this.tasksRepo.save(task);
    this.notifyCentral(savedTask);
    return savedTask;
  }

  async updateStatus(id: string, status: TaskStatus) {
    const task = await this.findOne(id);
    task.status = status;
    const savedTask = await this.tasksRepo.save(task);
    this.notifyCentral(savedTask);
    return savedTask;
  }

  private async notifyCentral(task: Task) {
    if (task.externalTaskId) {
       this.logger.log(`Syncing task ${task.id} (External: ${task.externalTaskId}) status ${task.status} to Central...`);
       try {
         await lastValueFrom(
           this.httpService.patch(`${this.centralUrl}/tasks/${task.externalTaskId}`, {
             status: task.status,
             assignedAgentId: task.assignedAgentId
           }, {
             headers: {
               'x-api-key': this.configService.get<string>('INTERNAL_API_KEY'),
             }
           })
         );
         this.logger.log('Sync successful.');
       } catch (error) {
         this.logger.error(`Sync failed: ${error.message}`);
       }
    }
  }
}

