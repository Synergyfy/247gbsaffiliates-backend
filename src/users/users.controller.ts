import { Controller, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiBody } from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('skills')
  @ApiOperation({ summary: 'Update user skills', description: 'Updates the skills for the authenticated user and checks for onboarding completion.' })
  @ApiBody({ schema: { type: 'object', properties: { skills: { type: 'array', items: { type: 'string' } } } } })
  @ApiResponse({ status: 200, description: 'Skills updated', schema: { example: { id: 'uuid', skills: ['SEO', 'Marketing'], isOnboarded: true } } })
  async updateSkills(@Request() req, @Body() body: { skills: string[] }) {
    return this.usersService.updateSkills(req.user.userId, body.skills);
  }
}
