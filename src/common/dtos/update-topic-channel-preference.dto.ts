import { IsString, IsEnum, IsBoolean } from 'class-validator';
import { Channel } from '../enums';

export class UpdateTopicChannelPreferenceDto {
  @IsString()
  userId: string;

  @IsString()
  topicId: string;

  @IsEnum(Channel)
  channel: Channel;

  @IsBoolean()
  isEnabled: boolean;
}
