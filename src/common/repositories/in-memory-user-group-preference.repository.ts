import { Injectable } from '@nestjs/common';
import { UserGroupPreference } from '../interfaces';
import { IUserGroupPreferenceRepository } from './user-group-preference.repository';

@Injectable()
export class InMemoryUserGroupPreferenceRepository implements IUserGroupPreferenceRepository {
  private data: Map<string, UserGroupPreference> = new Map();

  private generateKey(userId: string, groupId: string): string {
    return `${userId}#${groupId}`;
  }

  async create(data: UserGroupPreference): Promise<UserGroupPreference> {
    const key = this.generateKey(data.userId, data.groupId);
    this.data.set(key, data);
    return data;
  }

  async findAll(): Promise<UserGroupPreference[]> {
    return Array.from(this.data.values());
  }

  async findByUserIdAndGroupId(userId: string, groupId: string): Promise<UserGroupPreference | null> {
    const key = this.generateKey(userId, groupId);
    const item = this.data.get(key);
    return item || null;
  }

  async update(userId: string, groupId: string, data: Partial<UserGroupPreference>): Promise<UserGroupPreference | null> {
    const key = this.generateKey(userId, groupId);
    const existing = this.data.get(key);
    if (!existing) {
      return null;
    }
    const updated = { ...existing, ...data };
    this.data.set(key, updated);
    return updated;
  }

  async deleteByUserIdAndGroupId(userId: string, groupId: string): Promise<boolean> {
    const key = this.generateKey(userId, groupId);
    return this.data.delete(key);
  }
}
