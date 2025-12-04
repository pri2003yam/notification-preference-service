import { Injectable, BadRequestException, NotFoundException, Inject } from '@nestjs/common';
import { InMemoryRepository } from '../common/repositories';
import { InMemoryUserGroupPreferenceRepository } from '../common/repositories/in-memory-user-group-preference.repository';
import { InMemoryUserTopicPreferenceRepository } from '../common/repositories/in-memory-user-topic-preference.repository';
import { NotificationTopic, NotificationGroup, User, Organization } from '../common/interfaces';
import { Channel } from '../common/enums';
import { v4 as uuidv4 } from 'uuid';

export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @Inject('NotificationTopicRepository')
    private readonly topicRepository: InMemoryRepository<NotificationTopic>,
    @Inject('NotificationGroupRepository')
    private readonly groupRepository: InMemoryRepository<NotificationGroup>,
    @Inject('OrganizationRepository')
    private readonly organizationRepository: InMemoryRepository<Organization>,
    @Inject('UserRepository')
    private readonly userRepository: InMemoryRepository<User>,
    private readonly userGroupPreferenceRepository: InMemoryUserGroupPreferenceRepository,
    private readonly userTopicPreferenceRepository: InMemoryUserTopicPreferenceRepository,
  ) {}

  /**
   * Check if a user is allowed to receive a notification on a specific topic via a channel.
   *
   * Decision Logic:
   * 1. Verify user exists
   * 2. Find the topic and its parent group
   * 3. Check group-level preference: if explicitly disabled, block immediately
   * 4. Check topic + channel preference: if enabled, allow; otherwise block (default)
   *
   * @param userId - The user ID
   * @param topicId - The notification topic ID
   * @param channel - The notification channel
   * @returns PermissionCheckResult with allowed flag and reason
   */
  async checkPermission(userId: string, topicId: string, channel: Channel): Promise<PermissionCheckResult> {
    // Step 1: Verify user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Step 2: Find the topic and its parent group
    const topic = await this.topicRepository.findById(topicId);
    if (!topic) {
      throw new NotFoundException(`Topic with ID ${topicId} not found`);
    }

    const groupId = topic.groupId;

    // Step 3: Group Check - If user has explicitly disabled this group, block immediately
    const groupPreference = await this.userGroupPreferenceRepository.findByUserIdAndGroupId(userId, groupId);

    if (groupPreference && !groupPreference.isEnabled) {
      return {
        allowed: false,
        reason: `Group ${groupId} is disabled for user ${userId}`,
      };
    }

    // Step 4: Topic + Channel Check
    // If group is enabled or no preference set, check specific topic + channel preference
    const topicChannelPreference = await this.userTopicPreferenceRepository.findByUserIdTopicIdAndChannel(
      userId,
      topicId,
      channel,
    );

    if (topicChannelPreference && topicChannelPreference.isEnabled) {
      return {
        allowed: true,
        reason: `Topic ${topicId} on channel ${channel} is enabled for user ${userId}`,
      };
    }

    // Default: Block if preference is not set or explicitly disabled
    return {
      allowed: false,
      reason: `Topic ${topicId} on channel ${channel} is not enabled for user ${userId}`,
    };
  }

  /**
   * Update or create a group-level preference for a user.
   *
   * @param userId - The user ID
   * @param groupId - The group ID
   * @param isEnabled - Whether the group is enabled for this user
   * @returns Updated UserGroupPreference
   */
  async updateGroupPreference(userId: string, groupId: string, isEnabled: boolean) {
    // Verify user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const existingPreference = await this.userGroupPreferenceRepository.findByUserIdAndGroupId(userId, groupId);

    if (existingPreference) {
      return await this.userGroupPreferenceRepository.update(userId, groupId, { isEnabled });
    }

    return await this.userGroupPreferenceRepository.create({
      userId,
      groupId,
      isEnabled,
    });
  }

  /**
   * Update or create a topic-channel preference for a user.
   *
   * @param userId - The user ID
   * @param topicId - The topic ID
   * @param channel - The notification channel
   * @param isEnabled - Whether this channel is enabled for this topic
   * @returns Updated UserTopicPreference
   */
  async updateTopicChannelPreference(userId: string, topicId: string, channel: Channel, isEnabled: boolean) {
    // Verify user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const existingPreference = await this.userTopicPreferenceRepository.findByUserIdTopicIdAndChannel(
      userId,
      topicId,
      channel,
    );

    if (existingPreference) {
      return await this.userTopicPreferenceRepository.update(userId, topicId, channel, { isEnabled });
    }

    return await this.userTopicPreferenceRepository.create({
      userId,
      topicId,
      channel,
      isEnabled,
    });
  }

  /**
   * Create a new notification group for an organization.
   *
   * @param orgId - The organization ID
   * @param name - The group name
   * @returns Created NotificationGroup
   */
  async createGroup(orgId: string, name: string): Promise<NotificationGroup> {
    // Verify organization exists
    const org = await this.organizationRepository.findById(orgId);
    if (!org) {
      throw new NotFoundException(`Organization with ID ${orgId} not found`);
    }

    const group: NotificationGroup = {
      id: uuidv4(),
      orgId,
      name,
    };

    return await this.groupRepository.create(group);
  }

  /**
   * Create a new notification topic under a group.
   *
   * @param groupId - The group ID
   * @param name - The topic name
   * @returns Created NotificationTopic
   */
  async createTopic(groupId: string, name: string): Promise<NotificationTopic> {
    // Verify group exists
    const group = await this.groupRepository.findById(groupId);
    if (!group) {
      throw new NotFoundException(`Group with ID ${groupId} not found`);
    }

    const topic: NotificationTopic = {
      id: uuidv4(),
      groupId,
      name,
    };

    return await this.topicRepository.create(topic);
  }

  /**
   * Get all notification groups for an organization.
   *
   * @param orgId - The organization ID (optional, returns all if not provided)
   * @returns Array of NotificationGroups
   */
  async getGroups(orgId?: string): Promise<NotificationGroup[]> {
    const allGroups = await this.groupRepository.findAll();
    if (orgId) {
      return allGroups.filter(group => group.orgId === orgId);
    }
    return allGroups;
  }

  /**
   * Get all topics for a group.
   *
   * @param groupId - The group ID (optional, returns all if not provided)
   * @returns Array of NotificationTopics
   */
  async getTopics(groupId?: string): Promise<NotificationTopic[]> {
    const allTopics = await this.topicRepository.findAll();
    if (groupId) {
      return allTopics.filter(topic => topic.groupId === groupId);
    }
    return allTopics;
  }

  /**
   * Get all preferences for a user.
   *
   * @param userId - The user ID
   * @returns Object containing group and topic preferences
   */
  async getUserPreferences(userId: string) {
    // Verify user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const allGroupPrefs = await this.userGroupPreferenceRepository.findAll();
    const allTopicPrefs = await this.userTopicPreferenceRepository.findAll();

    const groupPreferences = allGroupPrefs.filter(pref => pref.userId === userId);
    const topicPreferences = allTopicPrefs.filter(pref => pref.userId === userId);

    return {
      userId,
      groupPreferences,
      topicPreferences,
    };
  }
}
