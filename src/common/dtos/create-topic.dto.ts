import { IsString } from 'class-validator';

export class CreateTopicDto {
  @IsString()
  groupId: string;

  @IsString()
  name: string;
}
