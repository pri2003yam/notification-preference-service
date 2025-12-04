import { Module, Global } from '@nestjs/common';
import { InMemoryRepository, InMemoryUserGroupPreferenceRepository, InMemoryUserTopicPreferenceRepository } from './repositories';
import { SeedingService } from './services';

/**
 * Shared Repository Instances
 * 
 * Creating single instances here ensures all modules share the same
 * in-memory data stores. This simulates a real database where all
 * services connect to the same data source.
 */
const orgRepo = new InMemoryRepository();
const userRepo = new InMemoryRepository();
const groupRepo = new InMemoryRepository();
const topicRepo = new InMemoryRepository();
const userGroupPrefRepo = new InMemoryUserGroupPreferenceRepository();
const userTopicPrefRepo = new InMemoryUserTopicPreferenceRepository();

/**
 * Common Module
 * 
 * This global module provides shared repositories and services to all
 * other modules in the application. Using @Global() decorator means
 * these providers are automatically available everywhere without
 * explicit imports.
 * 
 * Design Pattern: Dependency Injection
 * - NestJS IoC container manages instance lifecycle
 * - Services receive dependencies via constructor injection
 * - Easy to swap implementations (e.g., for testing or database change)
 */
@Global()
@Module({
  providers: [
    // Repository providers using custom tokens
    { provide: 'OrganizationRepository', useValue: orgRepo },
    { provide: 'UserRepository', useValue: userRepo },
    { provide: 'NotificationGroupRepository', useValue: groupRepo },
    { provide: 'NotificationTopicRepository', useValue: topicRepo },
    // Specialized preference repositories
    { provide: InMemoryUserGroupPreferenceRepository, useValue: userGroupPrefRepo },
    { provide: InMemoryUserTopicPreferenceRepository, useValue: userTopicPrefRepo },
    // Seeding service runs on startup to populate test data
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
