import { Module, Global } from '@nestjs/common';
import { InMemoryRepository, InMemoryUserGroupPreferenceRepository, InMemoryUserTopicPreferenceRepository } from './repositories';
import { SeedingService } from './services';

// Create single shared instances
const orgRepo = new InMemoryRepository();
const userRepo = new InMemoryRepository();
const groupRepo = new InMemoryRepository();
const topicRepo = new InMemoryRepository();
const userGroupPrefRepo = new InMemoryUserGroupPreferenceRepository();
const userTopicPrefRepo = new InMemoryUserTopicPreferenceRepository();

@Global()
@Module({
  providers: [
    { provide: 'OrganizationRepository', useValue: orgRepo },
    { provide: 'UserRepository', useValue: userRepo },
    { provide: 'NotificationGroupRepository', useValue: groupRepo },
    { provide: 'NotificationTopicRepository', useValue: topicRepo },
    { provide: InMemoryUserGroupPreferenceRepository, useValue: userGroupPrefRepo },
    { provide: InMemoryUserTopicPreferenceRepository, useValue: userTopicPrefRepo },
    SeedingService,
  ],
  exports: [
    'OrganizationRepository',
    'UserRepository',
    'NotificationGroupRepository',
    'NotificationTopicRepository',
    InMemoryUserGroupPreferenceRepository,
    InMemoryUserTopicPreferenceRepository,
  ],
})
export class CommonModule {}
