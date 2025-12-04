import { IsString } from 'class-validator';

export class CreateGroupDto {
  @IsString()
  orgId: string;

  @IsString()
  name: string;
}
