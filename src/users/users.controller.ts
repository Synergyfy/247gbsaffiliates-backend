import { Controller, Patch, Body, UseGuards, Request, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiBody } from '@nestjs/swagger';
import { UserRole } from './entities/user.entity';

@ApiTags('users')
@Controller('users')
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('agents')
  @ApiOperation({ summary: 'List all agents', description: 'Returns a list of all users with the AGENT role.' })
  @ApiResponse({ status: 200, description: 'List of agents' })
  async getAgents() {
    const [agents] = await this.usersService.findAll(1, 100, UserRole.AGENT);
    return agents.map(u => ({
      id: u.id,
      name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
    }));
  }

  @Patch('skills')
  @ApiOperation({ summary: 'Update user skills', description: 'Updates the skills for the authenticated user and checks for onboarding completion.' })
  @ApiBody({ schema: { type: 'object', properties: { skills: { type: 'array', items: { type: 'string' } } } } })
  @ApiResponse({ status: 200, description: 'Skills updated', schema: { example: { id: 'uuid', skills: ['SEO', 'Marketing'], isOnboarded: true } } })
  async updateSkills(@Request() req, @Body() body: { skills: string[] }) {
    return this.usersService.updateSkills(req.user.userId, body.skills);
  }
}
