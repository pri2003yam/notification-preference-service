import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { InMemoryRepository } from '../common/repositories';
import { Organization, User } from '../common/interfaces';
import { Role } from '../common/enums';

describe('OrganizationsService', () => {
  let service: OrganizationsService;
  let organizationRepository: InMemoryRepository<Organization>;
  let userRepository: InMemoryRepository<User>;

  // Test data
  const testOrgId = 'org-123';
  const testOrgName = 'Test Organization';

  beforeEach(async () => {
    // Create fresh in-memory repositories for each test
    organizationRepository = new InMemoryRepository<Organization>();
    userRepository = new InMemoryRepository<User>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationsService,
        { provide: 'OrganizationRepository', useValue: organizationRepository },
        { provide: 'UserRepository', useValue: userRepository },
      ],
    }).compile();

    service = module.get<OrganizationsService>(OrganizationsService);
  });

  describe('createOrganization', () => {
    it('should create a new organization', async () => {
      const result = await service.createOrganization(testOrgName);

      expect(result.name).toBe(testOrgName);
      expect(result.id).toBeDefined();
    });

    it('should generate unique IDs for each organization', async () => {
      const org1 = await service.createOrganization('Org 1');
      const org2 = await service.createOrganization('Org 2');

      expect(org1.id).not.toBe(org2.id);
    });
  });

  describe('getAllOrganizations', () => {
    it('should return empty array when no organizations exist', async () => {
      const result = await service.getAllOrganizations();

      expect(result).toEqual([]);
    });

    it('should return all organizations', async () => {
      await service.createOrganization('Org 1');
      await service.createOrganization('Org 2');

      const result = await service.getAllOrganizations();

      expect(result.length).toBe(2);
    });
  });

  describe('getOrganization', () => {
    it('should return organization by ID', async () => {
      const created = await service.createOrganization(testOrgName);

      const result = await service.getOrganization(created.id);

      expect(result.name).toBe(testOrgName);
      expect(result.id).toBe(created.id);
    });

    it('should throw NotFoundException for non-existent organization', async () => {
      await expect(
        service.getOrganization('non-existent-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getUsers', () => {
    it('should return empty array when organization has no users', async () => {
      const org = await service.createOrganization(testOrgName);

      const result = await service.getUsers(org.id);

      expect(result).toEqual([]);
    });

    it('should return all users in organization', async () => {
      const org = await service.createOrganization(testOrgName);
      await service.createUser(org.id, 'user1@test.com', Role.Admin);
      await service.createUser(org.id, 'user2@test.com', Role.Customer);

      const result = await service.getUsers(org.id);

      expect(result.length).toBe(2);
    });

    it('should only return users belonging to the specified organization', async () => {
      const org1 = await service.createOrganization('Org 1');
      const org2 = await service.createOrganization('Org 2');
      await service.createUser(org1.id, 'user1@test.com', Role.Admin);
      await service.createUser(org2.id, 'user2@test.com', Role.Customer);

      const result = await service.getUsers(org1.id);

      expect(result.length).toBe(1);
      expect(result[0].email).toBe('user1@test.com');
    });

    it('should throw NotFoundException for non-existent organization', async () => {
      await expect(
        service.getUsers('non-existent-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('createUser', () => {
    it('should create a new user with Admin role', async () => {
      const org = await service.createOrganization(testOrgName);

      const result = await service.createUser(org.id, 'admin@test.com', Role.Admin);

      expect(result.email).toBe('admin@test.com');
      expect(result.role).toBe(Role.Admin);
      expect(result.orgId).toBe(org.id);
      expect(result.id).toBeDefined();
    });

    it('should create a new user with Customer role', async () => {
      const org = await service.createOrganization(testOrgName);

      const result = await service.createUser(org.id, 'customer@test.com', Role.Customer);

      expect(result.role).toBe(Role.Customer);
    });

    it('should throw NotFoundException for non-existent organization', async () => {
      await expect(
        service.createUser('non-existent-org', 'test@test.com', Role.Admin),
      ).rejects.toThrow(NotFoundException);
    });

    it('should generate unique IDs for each user', async () => {
      const org = await service.createOrganization(testOrgName);
      const user1 = await service.createUser(org.id, 'user1@test.com', Role.Admin);
      const user2 = await service.createUser(org.id, 'user2@test.com', Role.Customer);

      expect(user1.id).not.toBe(user2.id);
    });
  });
});
