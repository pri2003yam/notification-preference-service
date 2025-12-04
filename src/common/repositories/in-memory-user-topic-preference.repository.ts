import { Injectable } from '@nestjs/common';
import { UserTopicPreference } from '../interfaces';
import { IUserTopicPreferenceRepository } from './user-topic-preference.repository';

@Injectable()
export class InMemoryUserTopicPreferenceRepository implements IUserTopicPreferenceRepository {
  private data: Map<string, UserTopicPreference> = new Map();

  private generateKey(userId: string, topicId: string, channel: string): string {
    return `${userId}#${topicId}#${channel}`;
  }

  async create(data: UserTopicPreference): Promise<UserTopicPreference> {
    const key = this.generateKey(data.userId, data.topicId, data.channel);
    this.data.set(key, data);
    return data;
  }

  async findAll(): Promise<UserTopicPreference[]> {
    return Array.from(this.data.values());
  }

  async findByUserIdAndTopicId(userId: string, topicId: string): Promise<UserTopicPreference[]> {
    const prefix = `${userId}#${topicId}#`;
    return Array.from(this.data.values()).filter((item) =>
      this.generateKey(item.userId, item.topicId, item.channel).startsWith(prefix)
    );
  }

  async findByUserIdTopicIdAndChannel(userId: string, topicId: string, channel: string): Promise<UserTopicPreference | null> {
    const key = this.generateKey(userId, topicId, channel);
    const item = this.data.get(key);
    return item || null;
  }

  async update(userId: string, topicId: string, channel: string, data: Partial<UserTopicPreference>): Promise<UserTopicPreference | null> {
    const key = this.generateKey(userId, topicId, channel);
    const existing = this.data.get(key);
    if (!existing) {
      return null;
    }
    const updated = { ...existing, ...data };
    this.data.set(key, updated);
    return updated;
  }

  async deleteByUserIdAndTopicId(userId: string, topicId: string): Promise<boolean> {
    const prefix = `${userId}#${topicId}#`;
    let deleted = false;
    for (const key of this.data.keys()) {
      if (key.startsWith(prefix)) {
        this.data.delete(key);
        deleted = true;
      }
    }
    return deleted;
  }
}
