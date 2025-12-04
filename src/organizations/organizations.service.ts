import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InMemoryRepository } from '../common/repositories';
import { Organization, User } from '../common/interfaces';
import { Role } from '../common/enums';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrganizationsService {
  constructor(
    @Inject('OrganizationRepository')
    private readonly organizationRepository: InMemoryRepository<Organization>,
    @Inject('UserRepository')
    private readonly userRepository: InMemoryRepository<User>,
  ) {}

  /**
   * Create a new organization.
   *
   * @param name - Organization name
   * @returns Created Organization
   */
  async createOrganization(name: string): Promise<Organization> {
    const org: Organization = {
      id: uuidv4(),
      name,
    };

    return await this.organizationRepository.create(org);
  }

  /**
   * Get all organizations.
   *
   * @returns Array of Organizations
   */
  async getAllOrganizations(): Promise<Organization[]> {
    return await this.organizationRepository.findAll();
  }

  /**
   * Get an organization by ID.
   *
   * @param id - Organization ID
   * @returns Organization or throws NotFoundException
   */
  async getOrganization(id: string): Promise<Organization> {
    const org = await this.organizationRepository.findById(id);
    if (!org) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }
    return org;
  }

  /**
   * Get all users in an organization.
   *
   * @param orgId - Organization ID
   * @returns Array of Users
   */
  async getUsers(orgId: string): Promise<User[]> {
    // Verify organization exists
    const org = await this.organizationRepository.findById(orgId);
    if (!org) {
      throw new NotFoundException(`Organization with ID ${orgId} not found`);
    }

    const allUsers = await this.userRepository.findAll();
    return allUsers.filter(user => user.orgId === orgId);
  }

  /**
   * Create a new user in an organization.
   *
   * @param orgId - The organization ID
   * @param email - User email
   * @param role - User role (Admin or Customer)
   * @returns Created User
   */
  async createUser(orgId: string, email: string, role: Role): Promise<User> {
    // Verify organization exists
    const org = await this.organizationRepository.findById(orgId);
    if (!org) {
      throw new NotFoundException(`Organization with ID ${orgId} not found`);
    }

    const newUser: User = {
      id: uuidv4(),
      orgId,
      email,
      role,
    };

    return await this.userRepository.create(newUser);
  }
}
