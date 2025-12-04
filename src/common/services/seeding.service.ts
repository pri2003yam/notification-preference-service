import { Injectable, OnModuleInit, Inject } from '@nestjs/common';
import { InMemoryRepository } from '../repositories';
import { Organization, User, NotificationGroup, NotificationTopic } from '../interfaces';
import { Role } from '../enums';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SeedingService implements OnModuleInit {
  constructor(
    @Inject('OrganizationRepository')
    private readonly organizationRepository: InMemoryRepository<Organization>,
    @Inject('UserRepository')
    private readonly userRepository: InMemoryRepository<User>,
    @Inject('NotificationGroupRepository')
    private readonly groupRepository: InMemoryRepository<NotificationGroup>,
    @Inject('NotificationTopicRepository')
    private readonly topicRepository: InMemoryRepository<NotificationTopic>,
  ) {}

  async onModuleInit() {
    console.log('🌱 Starting database seeding...');

    // Create Organization
    const techCorpId = uuidv4();
    const techCorp: Organization = {
      id: techCorpId,
      name: 'TechCorp',
    };
    await this.organizationRepository.create(techCorp);
    console.log(`✅ Created Organization: ${techCorp.name} (ID: ${techCorpId})`);

    // Create Users
    const adminUserId = uuidv4();
    const adminUser: User = {
      id: adminUserId,
      orgId: techCorpId,
      email: 'admin@techcorp.com',
      role: Role.Admin,
    };
    await this.userRepository.create(adminUser);
    console.log(`✅ Created Admin User: ${adminUser.email} (ID: ${adminUserId})`);

    const customerUserId = uuidv4();
    const customerUser: User = {
      id: customerUserId,
      orgId: techCorpId,
      email: 'customer@techcorp.com',
      role: Role.Customer,
    };
    await this.userRepository.create(customerUser);
    console.log(`✅ Created Customer User: ${customerUser.email} (ID: ${customerUserId})`);

    // Create Notification Groups
    const promotionsGroupId = uuidv4();
    const promotionsGroup: NotificationGroup = {
      id: promotionsGroupId,
      orgId: techCorpId,
      name: 'Promotions',
    };
    await this.groupRepository.create(promotionsGroup);
    console.log(`✅ Created Notification Group: ${promotionsGroup.name} (ID: ${promotionsGroupId})`);

    const updatesGroupId = uuidv4();
    const updatesGroup: NotificationGroup = {
      id: updatesGroupId,
      orgId: techCorpId,
      name: 'Updates',
    };
    await this.groupRepository.create(updatesGroup);
    console.log(`✅ Created Notification Group: ${updatesGroup.name} (ID: ${updatesGroupId})`);

    // Create Topics for Promotions Group
    const newOffersTopicId = uuidv4();
    const newOffersTopic: NotificationTopic = {
      id: newOffersTopicId,
      groupId: promotionsGroupId,
      name: 'New Offers',
    };
    await this.topicRepository.create(newOffersTopic);
    console.log(`✅ Created Topic: ${newOffersTopic.name} (ID: ${newOffersTopicId})`);

    const flashSaleTopicId = uuidv4();
    const flashSaleTopic: NotificationTopic = {
      id: flashSaleTopicId,
      groupId: promotionsGroupId,
      name: 'Flash Sales',
    };
    await this.topicRepository.create(flashSaleTopic);
    console.log(`✅ Created Topic: ${flashSaleTopic.name} (ID: ${flashSaleTopicId})`);

    // Create Topics for Updates Group
    const systemUpdatesTopicId = uuidv4();
    const systemUpdatesTopic: NotificationTopic = {
      id: systemUpdatesTopicId,
      groupId: updatesGroupId,
      name: 'System Updates',
    };
    await this.topicRepository.create(systemUpdatesTopic);
    console.log(`✅ Created Topic: ${systemUpdatesTopic.name} (ID: ${systemUpdatesTopicId})`);

    const maintenanceTopicId = uuidv4();
    const maintenanceTopic: NotificationTopic = {
      id: maintenanceTopicId,
      groupId: updatesGroupId,
      name: 'Maintenance',
    };
    await this.topicRepository.create(maintenanceTopic);
    console.log(`✅ Created Topic: ${maintenanceTopic.name} (ID: ${maintenanceTopicId})`);

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📋 Seeded Data Summary:');
    console.log(`  Organization: TechCorp (${techCorpId})`);
    console.log(`  Admin User: admin@techcorp.com (${adminUserId})`);
    console.log(`  Customer User: customer@techcorp.com (${customerUserId})`);
    console.log(`  Group 1: Promotions (${promotionsGroupId})`);
    console.log(`    - Topic: New Offers (${newOffersTopicId})`);
    console.log(`    - Topic: Flash Sales (${flashSaleTopicId})`);
    console.log(`  Group 2: Updates (${updatesGroupId})`);
    console.log(`    - Topic: System Updates (${systemUpdatesTopicId})`);
    console.log(`    - Topic: Maintenance (${maintenanceTopicId})`);
  }
}
