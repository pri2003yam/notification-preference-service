import { IsString, IsEnum } from 'class-validator';
import { Channel } from '../enums';

export class CheckPermissionDto {
  @IsString()
  userId: string;

  @IsString()
  topicId: string;

  @IsEnum(Channel)
  channel: Channel;
}
