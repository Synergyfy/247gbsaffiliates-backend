import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { VerificationStatus } from '../../../users/entities/user.entity';

export class UpdateVerificationStatusDto {
  @ApiProperty({ enum: VerificationStatus })
  @IsEnum(VerificationStatus)
  status: VerificationStatus;
}
