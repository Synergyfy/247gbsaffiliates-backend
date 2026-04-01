import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('system_settings')
export class SystemSetting {
  @ApiProperty({ example: 'site_name' })
  @PrimaryColumn()
  key: string;

  @ApiProperty({ example: '247 Affiliate' })
  @Column({ type: 'text' })
  value: string;

  @ApiProperty({ example: 'The name of the platform displayed across the site.' })
  @Column({ nullable: true })
  description: string;

  @UpdateDateColumn()
  updatedAt: Date;
}
