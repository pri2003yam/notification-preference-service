import { Role } from '../enums';

export interface User {
  id: string;
  orgId: string;
  email: string;
  role: Role;
}
