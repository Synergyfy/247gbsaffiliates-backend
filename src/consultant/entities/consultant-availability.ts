import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('consultant_availabilities')
export class ConsultantAvailability {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @Column({ type: 'int' })
  dayOfWeek: number; // 0 (Sun) to 6 (Sat)

  @Column({ type: 'time' })
  startTime: string; // e.g., "09:00:00"

  @Column({ type: 'time' })
  endTime: string; // e.g., "17:00:00"

  @Column({ default: true })
  isActive: boolean;
}
