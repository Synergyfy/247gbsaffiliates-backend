import { Injectable } from '@nestjs/common';
import { UsersService } from '../../users/users.service';

@Injectable()
export class ProfileService {
  constructor(private usersService: UsersService) {}

  async getProfile(userId: string) {
    const user = await this.usersService.findOne(userId);
    return {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      bio: user.bio,
      skills: user.skills || [],
      profileImage: user.profileImage,
      hourlyRate: user.hourlyRate,
      timezone: user.timezone,
      languages: user.languages || [],
      portfolioUrl: user.portfolioUrl,
      verificationStatus: user.verificationStatus,
    };
  }

  async updateProfile(userId: string, data: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    skills?: string[];
    profileImage?: string;
    hourlyRate?: number;
    timezone?: string;
    languages?: string[];
    portfolioUrl?: string;
  }) {
    return this.usersService.update(userId, data);
  }
}
