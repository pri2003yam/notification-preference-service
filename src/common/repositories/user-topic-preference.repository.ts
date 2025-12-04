import { UserTopicPreference } from '../interfaces';

export interface IUserTopicPreferenceRepository {
  create(data: UserTopicPreference): Promise<UserTopicPreference>;
  findAll(): Promise<UserTopicPreference[]>;
  findByUserIdAndTopicId(userId: string, topicId: string): Promise<UserTopicPreference[]>;
  findByUserIdTopicIdAndChannel(userId: string, topicId: string, channel: string): Promise<UserTopicPreference | null>;
  update(userId: string, topicId: string, channel: string, data: Partial<UserTopicPreference>): Promise<UserTopicPreference | null>;
  deleteByUserIdAndTopicId(userId: string, topicId: string): Promise<boolean>;
}
