import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('activity_logs')
export class ActivityLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'User Signup' })
  @Column()
  action: string;

  @ApiProperty({ example: 'A new user has registered on the platform.' })
  @Column('text')
  details: string;

  @ApiProperty({ example: 'info' })
  @Column({ default: 'info' })
  type: string; // info, warning, error, success

  @CreateDateColumn()
  createdAt: Date;
}
