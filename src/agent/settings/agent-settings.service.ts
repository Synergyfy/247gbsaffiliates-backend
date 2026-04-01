import { Injectable } from '@nestjs/common';
import { UsersService } from '../../users/users.service';

@Injectable()
export class AgentSettingsService {
  constructor(private usersService: UsersService) {}

  async getAgentProfile(userId: string) {
    const user = await this.usersService.findOne(userId);
    return {
      displayName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
      email: user.email,
      notificationSettings: user.notificationSettings || {
        'New Task Available': true,
        'Payment Received': true,
        'Message from Manager': true,
        'Platform Updates': true
      }
    };
  }

  async updateAgentSettings(userId: string, data: any) {
    // Separate profile name from settings if user provides it
    const updateData: any = {};
    
    if (data.displayName) {
      const names = data.displayName.split(' ');
      updateData.firstName = names[0] || '';
      updateData.lastName = names.slice(1).join(' ') || '';
    }
    
    if (data.email) {
      updateData.email = data.email;
    }
    
    if (data.notificationSettings) {
      updateData.notificationSettings = data.notificationSettings;
    }

    return this.usersService.update(userId, updateData);
  }
}
