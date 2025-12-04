import { IsString, IsBoolean } from 'class-validator';

export class UpdateGroupPreferenceDto {
  @IsString()
  userId: string;

  @IsString()
  groupId: string;

  @IsBoolean()
  isEnabled: boolean;
}
