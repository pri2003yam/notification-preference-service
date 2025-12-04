import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import {
  UpdateGroupPreferenceDto,
  UpdateTopicChannelPreferenceDto,
  CheckPermissionDto,
  CreateGroupDto,
  CreateTopicDto,
} from '../common/dtos';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  // ==================== GROUP MANAGEMENT ====================

  /**
   * Create a new notification group for an organization.
   *
   * @param createGroupDto - Contains orgId, name
   * @returns Created NotificationGroup
   */
  @Post('groups')
  async createGroup(@Body() createGroupDto: CreateGroupDto) {
    const { orgId, name } = createGroupDto;
    return await this.notificationsService.createGroup(orgId, name);
  }

  /**
   * Get all notification groups, optionally filtered by organization.
   *
   * @param orgId - Optional organization ID to filter by
   * @returns Array of NotificationGroups
   */
  @Get('groups')
  async getGroups(@Query('orgId') orgId?: string) {
    return await this.notificationsService.getGroups(orgId);
  }

  // ==================== TOPIC MANAGEMENT ====================

  /**
   * Create a new notification topic under a group.
   *
   * @param createTopicDto - Contains groupId, name
   * @returns Created NotificationTopic
   */
  @Post('topics')
  async createTopic(@Body() createTopicDto: CreateTopicDto) {
    const { groupId, name } = createTopicDto;
    return await this.notificationsService.createTopic(groupId, name);
  }

  /**
   * Get all notification topics, optionally filtered by group.
   *
   * @param groupId - Optional group ID to filter by
   * @returns Array of NotificationTopics
   */
  @Get('topics')
  async getTopics(@Query('groupId') groupId?: string) {
    return await this.notificationsService.getTopics(groupId);
  }

  // ==================== PREFERENCE MANAGEMENT ====================

  /**
   * Get all preferences for a specific user.
   *
   * @param userId - The user ID
   * @returns Object containing group and topic preferences
   */
  @Get('preferences/:userId')
  async getUserPreferences(@Param('userId') userId: string) {
    return await this.notificationsService.getUserPreferences(userId);
  }

  /**
   * Update group-level preference for a user.
   *
   * @param updateGroupPreferenceDto - Contains userId, groupId, isEnabled
   * @returns Updated UserGroupPreference
   */
  @Post('preferences/group')
  async updateGroupPreference(@Body() updateGroupPreferenceDto: UpdateGroupPreferenceDto) {
    const { userId, groupId, isEnabled } = updateGroupPreferenceDto;
    return await this.notificationsService.updateGroupPreference(userId, groupId, isEnabled);
  }

  /**
   * Update topic-channel preference for a user.
   *
   * @param updateTopicChannelPreferenceDto - Contains userId, topicId, channel, isEnabled
   * @returns Updated UserTopicPreference
   */
  @Post('preferences/topic')
  async updateTopicChannelPreference(
    @Body() updateTopicChannelPreferenceDto: UpdateTopicChannelPreferenceDto,
  ) {
    const { userId, topicId, channel, isEnabled } = updateTopicChannelPreferenceDto;
    return await this.notificationsService.updateTopicChannelPreference(userId, topicId, channel, isEnabled);
  }

  // ==================== PERMISSION CHECK ====================

  /**
   * Check if a user is allowed to receive a notification on a specific topic via a channel.
   *
   * @param checkPermissionDto - Contains userId, topicId, channel
   * @returns PermissionCheckResult with allowed flag and reason
   */
  @Post('check-permission')
  async checkPermission(@Body() checkPermissionDto: CheckPermissionDto) {
    const { userId, topicId, channel } = checkPermissionDto;
    return await this.notificationsService.checkPermission(userId, topicId, channel);
  }
}
