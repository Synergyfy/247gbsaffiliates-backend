import { Injectable } from '@nestjs/common';
import { TasksService } from '../../tasks/tasks.service';
import { TaskStatus } from '../../tasks/entities/task.entity';

@Injectable()
export class AgentTasksService {
  constructor(private tasksService: TasksService) {}

  async getAvailableTasks(page: number = 1, limit: number = 10, search?: string, categoryId?: string) {
    // Only return tasks with status 'OPEN'. 
    // In production, we'd also filter by skills match.
    return this.tasksService.findAll({
      page,
      limit,
      search,
      status: TaskStatus.OPEN,
    });
  }

  async getMyTasks(agentId: string) {
    // Should filter by tasks where assignedAgentId = agentId
    // Adding this placeholder for the "My Tasks" page
    return []; 
  }

  async acceptTask(agentId: string, taskId: string) {
    return this.tasksService.assign(taskId, agentId);
  }
}
