import { UserGroupPreference } from '../interfaces';

export interface IUserGroupPreferenceRepository {
  create(data: UserGroupPreference): Promise<UserGroupPreference>;
  findAll(): Promise<UserGroupPreference[]>;
  findByUserIdAndGroupId(userId: string, groupId: string): Promise<UserGroupPreference | null>;
  update(userId: string, groupId: string, data: Partial<UserGroupPreference>): Promise<UserGroupPreference | null>;
  deleteByUserIdAndGroupId(userId: string, groupId: string): Promise<boolean>;
}
