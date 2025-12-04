import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateUserDto } from '../common/dtos';
import { IsString } from 'class-validator';

/**
 * DTO for creating a new organization.
 */
class CreateOrganizationDto {
  @IsString()
  name: string;
}

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  /**
   * Create a new organization.
   *
   * @param createOrgDto - Contains name
   * @returns Created Organization
   */
  @Post()
  async createOrganization(@Body() createOrgDto: CreateOrganizationDto) {
    return await this.organizationsService.createOrganization(createOrgDto.name);
  }

  /**
   * Get all organizations.
   *
   * @returns Array of Organizations
   */
  @Get()
  async getAllOrganizations() {
    return await this.organizationsService.getAllOrganizations();
  }

  /**
   * Get an organization by ID.
   *
   * @param id - Organization ID
   * @returns Organization
   */
  @Get(':id')
  async getOrganization(@Param('id') id: string) {
    return await this.organizationsService.getOrganization(id);
  }

  /**
   * Get all users in an organization.
   *
   * @param orgId - Organization ID
   * @returns Array of Users
   */
  @Get(':orgId/users')
  async getUsers(@Param('orgId') orgId: string) {
    return await this.organizationsService.getUsers(orgId);
  }

  /**
   * Create a new user in an organization.
   *
   * @param createUserDto - Contains orgId, email, role
   * @returns Created User
   */
  @Post('users')
  async createUser(@Body() createUserDto: CreateUserDto) {
    const { orgId, email, role } = createUserDto;
    return await this.organizationsService.createUser(orgId, email, role);
  }
}
