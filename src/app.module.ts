import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { NotificationsModule } from './notifications/notifications.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [CommonModule, OrganizationsModule, NotificationsModule, HealthModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
