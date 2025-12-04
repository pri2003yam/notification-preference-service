import { IsString, IsEmail, IsEnum } from 'class-validator';
import { Role } from '../enums';

export class CreateUserDto {
  @IsString()
  orgId: string;

  @IsEmail()
  email: string;

  @IsEnum(Role)
  role: Role;
}
