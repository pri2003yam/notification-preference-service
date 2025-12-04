import { Channel } from '../enums';

export interface UserTopicPreference {
  userId: string;
  topicId: string;
  channel: Channel;
  isEnabled: boolean;
}
