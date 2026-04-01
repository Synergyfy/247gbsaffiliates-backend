import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LearningResource } from './entities/learning-resource.entity';

@Injectable()
export class LearningService {
  private readonly logger = new Logger(LearningService.name);

  constructor(
    @InjectRepository(LearningResource)
    private readonly learningRepository: Repository<LearningResource>,
  ) {}

  async findAll(role?: string): Promise<LearningResource[]> {
    if (role) {
      return this.learningRepository.find({ where: { role } });
    }
    return this.learningRepository.find();
  }

  async seedData(): Promise<{ message: string }> {
    const count = await this.learningRepository.count();
    if (count > 0) {
      return { message: 'Learning resources already seeded.' };
    }

    const initialData = [
      {
        title: 'Mastering SEO Fundamentals',
        description: 'Learn the core principles of Search Engine Optimization including keyword research, on-page optimization, and link building strategies.',
        category: 'knowledge',
        duration: '45 min',
        difficulty: 'beginner',
        url: '#',
        role: 'agent'
      },
      {
        title: 'Social Media Strategy Workshop',
        description: 'Develop effective social media campaigns that drive engagement and conversions across multiple platforms.',
        category: 'skills',
        duration: '60 min',
        difficulty: 'intermediate',
        url: '#',
        role: 'agent'
      },
      {
        title: 'Client Communication Best Practices',
        description: 'Handle difficult client scenarios with professionalism and turn challenges into opportunities.',
        category: 'scenario',
        duration: '30 min',
        difficulty: 'intermediate',
        url: '#',
        role: 'agent'
      },
      {
        title: 'AI Content Generation Tools',
        description: 'Leverage AI tools to create compelling content faster while maintaining quality and authenticity.',
        category: 'skills',
        duration: '40 min',
        difficulty: 'advanced',
        url: '#',
        role: 'agent'
      },
      {
        title: 'Project Management Fundamentals',
        description: 'Master the basics of project planning, execution, and delivery using Agile and Waterfall methodologies.',
        category: 'knowledge',
        duration: '55 min',
        difficulty: 'intermediate',
        url: '#',
        role: 'account_manager'
      },
      {
        title: 'Handling Scope Creep',
        description: 'Learn strategies to identify and manage scope creep while maintaining client satisfaction.',
        category: 'scenario',
        duration: '25 min',
        difficulty: 'advanced',
        url: '#',
        role: 'account_manager'
      },
      {
        title: 'Strategic Business Analysis',
        description: 'Conduct comprehensive business analysis using frameworks like SWOT, Porter\'s Five Forces, and PESTLE.',
        category: 'knowledge',
        duration: '60 min',
        difficulty: 'advanced',
        url: '#',
        role: 'consultant'
      },
      {
        title: 'Financial Modeling Basics',
        description: 'Build financial models to forecast revenue, analyze profitability, and support strategic decisions.',
        category: 'skills',
        duration: '70 min',
        difficulty: 'advanced',
        url: '#',
        role: 'consultant'
      }
    ];

    await this.learningRepository.save(initialData);
    this.logger.log(`Seeded ${initialData.length} learning resources.`);
    return { message: `Successfully seeded ${initialData.length} learning resources.` };
  }
}
