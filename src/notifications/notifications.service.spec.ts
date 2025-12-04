import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { InMemoryRepository } from '../common/repositories';
import { InMemoryUserGroupPreferenceRepository } from '../common/repositories/in-memory-user-group-preference.repository';
import { InMemoryUserTopicPreferenceRepository } from '../common/repositories/in-memory-user-topic-preference.repository';
import { Channel } from '../common/enums';
import { User, Organization, NotificationGroup, NotificationTopic } from '../common/interfaces';
import { Role } from '../common/enums';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let userRepository: InMemoryRepository<User>;
  let organizationRepository: InMemoryRepository<Organization>;
  let groupRepository: InMemoryRepository<NotificationGroup>;
  let topicRepository: InMemoryRepository<NotificationTopic>;
  let userGroupPreferenceRepository: InMemoryUserGroupPreferenceRepository;
  let userTopicPreferenceRepository: InMemoryUserTopicPreferenceRepository;

  // Test data - IDs
  const testUserId = 'user-123';
  const testOrgId = 'org-123';
  const testGroupId = 'group-123';
  const testTopicId = 'topic-123';

  beforeEach(async () => {
    // Create fresh in-memory repositories for each test
    userRepository = new InMemoryRepository<User>();
    organizationRepository = new InMemoryRepository<Organization>();
    groupRepository = new InMemoryRepository<NotificationGroup>();
    topicRepository = new InMemoryRepository<NotificationTopic>();
    userGroupPreferenceRepository = new InMemoryUserGroupPreferenceRepository();
    userTopicPreferenceRepository = new InMemoryUserTopicPreferenceRepository();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        { provide: 'UserRepository', useValue: userRepository },
        { provide: 'OrganizationRepository', useValue: organizationRepository },
        { provide: 'NotificationGroupRepository', useValue: groupRepository },
        { provide: 'NotificationTopicRepository', useValue: topicRepository },
        { provide: InMemoryUserGroupPreferenceRepository, useValue: userGroupPreferenceRepository },
        { provide: InMemoryUserTopicPreferenceRepository, useValue: userTopicPreferenceRepository },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);

    // Seed test data
    await organizationRepository.create({ id: testOrgId, name: 'Test Org' });
    await userRepository.create({ id: testUserId, orgId: testOrgId, email: 'test@test.com', role: Role.Customer });
    await groupRepository.create({ id: testGroupId, orgId: testOrgId, name: 'Promotions' });
    await topicRepository.create({ id: testTopicId, groupId: testGroupId, name: 'New Offers' });
  });

  describe('checkPermission', () => {
    it('should return allowed: false by default (default-deny model)', async () => {
      // No preferences set - should deny by default
      const result = await service.checkPermission(testUserId, testTopicId, Channel.Email);

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('not enabled');
    });

    it('should return allowed: true when topic+channel is explicitly enabled', async () => {
      // Enable the topic+channel
      await service.updateTopicChannelPreference(testUserId, testTopicId, Channel.Email, true);

      const result = await service.checkPermission(testUserId, testTopicId, Channel.Email);

      expect(result.allowed).toBe(true);
      expect(result.reason).toContain('enabled');
    });

    it('should return allowed: false when group is explicitly disabled (group override)', async () => {
      // Enable topic+channel first
      await service.updateTopicChannelPreference(testUserId, testTopicId, Channel.Email, true);
      // Then disable the group (should override topic preference)
      await service.updateGroupPreference(testUserId, testGroupId, false);

      const result = await service.checkPermission(testUserId, testTopicId, Channel.Email);

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('Group');
      expect(result.reason).toContain('disabled');
    });

    it('should throw NotFoundException for non-existent user', async () => {
      await expect(
        service.checkPermission('non-existent-user', testTopicId, Channel.Email),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException for non-existent topic', async () => {
      await expect(
        service.checkPermission(testUserId, 'non-existent-topic', Channel.Email),
      ).rejects.toThrow(NotFoundException);
    });

    it('should allow SMS channel independently from Email channel', async () => {
      // Enable only Email
      await service.updateTopicChannelPreference(testUserId, testTopicId, Channel.Email, true);

      // Email should be allowed
      const emailResult = await service.checkPermission(testUserId, testTopicId, Channel.Email);
      expect(emailResult.allowed).toBe(true);

      // SMS should still be denied (different channel)
      const smsResult = await service.checkPermission(testUserId, testTopicId, Channel.SMS);
      expect(smsResult.allowed).toBe(false);
    });
  });

  describe('updateGroupPreference', () => {
    it('should create a new group preference', async () => {
      const result = await service.updateGroupPreference(testUserId, testGroupId, true);

      expect(result!.userId).toBe(testUserId);
      expect(result!.groupId).toBe(testGroupId);
      expect(result!.isEnabled).toBe(true);
    });

    it('should update existing group preference', async () => {
      // Create initial preference
      await service.updateGroupPreference(testUserId, testGroupId, true);
      
      // Update to disabled
      const result = await service.updateGroupPreference(testUserId, testGroupId, false);

      expect(result!.isEnabled).toBe(false);
    });

    it('should throw NotFoundException for non-existent user', async () => {
      await expect(
        service.updateGroupPreference('non-existent-user', testGroupId, true),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateTopicChannelPreference', () => {
    it('should create a new topic+channel preference', async () => {
      const result = await service.updateTopicChannelPreference(
        testUserId,
        testTopicId,
        Channel.Push,
        true,
      );

      expect(result!.userId).toBe(testUserId);
      expect(result!.topicId).toBe(testTopicId);
      expect(result!.channel).toBe(Channel.Push);
      expect(result!.isEnabled).toBe(true);
    });

    it('should update existing topic+channel preference', async () => {
      // Create initial preference
      await service.updateTopicChannelPreference(testUserId, testTopicId, Channel.Email, true);
      
      // Update to disabled
      const result = await service.updateTopicChannelPreference(
        testUserId,
        testTopicId,
        Channel.Email,
        false,
      );

      expect(result!.isEnabled).toBe(false);
    });
  });

  describe('createGroup', () => {
    it('should create a notification group', async () => {
      const result = await service.createGroup(testOrgId, 'New Group');

      expect(result.name).toBe('New Group');
      expect(result.orgId).toBe(testOrgId);
      expect(result.id).toBeDefined();
    });

    it('should throw NotFoundException for non-existent organization', async () => {
      await expect(
        service.createGroup('non-existent-org', 'New Group'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('createTopic', () => {
    it('should create a notification topic', async () => {
      const result = await service.createTopic(testGroupId, 'New Topic');

      expect(result.name).toBe('New Topic');
      expect(result.groupId).toBe(testGroupId);
      expect(result.id).toBeDefined();
    });

    it('should throw NotFoundException for non-existent group', async () => {
      await expect(
        service.createTopic('non-existent-group', 'New Topic'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getGroups', () => {
    it('should return all groups', async () => {
      const result = await service.getGroups();

      expect(result.length).toBe(1);
      expect(result[0].name).toBe('Promotions');
    });

    it('should filter groups by orgId', async () => {
      // Create another org and group
      await organizationRepository.create({ id: 'org-456', name: 'Other Org' });
      await groupRepository.create({ id: 'group-456', orgId: 'org-456', name: 'Other Group' });

      const result = await service.getGroups(testOrgId);

      expect(result.length).toBe(1);
      expect(result[0].orgId).toBe(testOrgId);
    });
  });

  describe('getTopics', () => {
    it('should return all topics', async () => {
      const result = await service.getTopics();

      expect(result.length).toBe(1);
      expect(result[0].name).toBe('New Offers');
    });

    it('should filter topics by groupId', async () => {
      // Create another topic in a different group
      await groupRepository.create({ id: 'group-456', orgId: testOrgId, name: 'Other Group' });
      await topicRepository.create({ id: 'topic-456', groupId: 'group-456', name: 'Other Topic' });

      const result = await service.getTopics(testGroupId);

      expect(result.length).toBe(1);
      expect(result[0].groupId).toBe(testGroupId);
    });
  });

  describe('getUserPreferences', () => {
    it('should return empty preferences for new user', async () => {
      const result = await service.getUserPreferences(testUserId);

      expect(result.userId).toBe(testUserId);
      expect(result.groupPreferences).toEqual([]);
      expect(result.topicPreferences).toEqual([]);
    });

    it('should return user preferences after setting them', async () => {
      // Set some preferences
      await service.updateGroupPreference(testUserId, testGroupId, true);
      await service.updateTopicChannelPreference(testUserId, testTopicId, Channel.Email, true);

      const result = await service.getUserPreferences(testUserId);

      expect(result.groupPreferences.length).toBe(1);
      expect(result.topicPreferences.length).toBe(1);
    });

    it('should throw NotFoundException for non-existent user', async () => {
      await expect(
        service.getUserPreferences('non-existent-user'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
