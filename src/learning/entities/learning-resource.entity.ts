import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('learning_resources')
export class LearningResource {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  category: string; // 'scenario' | 'knowledge' | 'skills' | 'general'

  @Column()
  duration: string;

  @Column()
  difficulty: string; // 'beginner' | 'intermediate' | 'advanced'

  @Column()
  url: string;

  @Column()
  role: string; // 'agent' | 'account_manager' | 'consultant' | 'admin' 

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
