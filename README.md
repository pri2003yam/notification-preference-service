# Notification Preference Service

A NestJS-based microservice for managing user notification preferences across organizations. This service implements a **default-deny permission model** where users must explicitly opt-in to receive notifications.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Postman Testing](#postman-testing)
- [Unit Tests](#unit-tests)
- [Design Patterns](#design-patterns)
- [Project Structure](#project-structure)

## ✨ Features

- **Multi-tenant Support**: Organizations can have multiple users with role-based access
- **Hierarchical Notifications**: Groups → Topics → Channels structure
- **Granular Preferences**: Users can enable/disable at group level or topic+channel level
- **Default-Deny Model**: Notifications are blocked unless explicitly enabled
- **6 Notification Channels**: EMAIL, SMS, PUSH, IN_APP, CHAT, WHATSAPP
- **In-Memory Storage**: Extensible repository pattern for easy database integration

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Organization                            │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                 Notification Groups                  │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │    │
│  │  │ Promotions  │  │   Updates   │  │   Alerts    │  │    │
│  │  │  ┌───────┐  │  │  ┌───────┐  │  │  ┌───────┐  │  │    │
│  │  │  │Topics │  │  │  │Topics │  │  │  │Topics │  │  │    │
│  │  │  └───────┘  │  │  └───────┘  │  │  └───────┘  │  │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                      Users                           │    │
│  │    [Admin]              [Customer]                   │    │
│  │    - Group Prefs        - Group Prefs                │    │
│  │    - Topic+Channel      - Topic+Channel              │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### Permission Check Flow

```
checkPermission(userId, topicId, channel)
        │
        ▼
  ┌─────────────┐
  │ User exists?│──No──► 404 Not Found
  └──────┬──────┘
         │ Yes
         ▼
  ┌─────────────┐
  │Topic exists?│──No──► 404 Not Found
  └──────┬──────┘
         │ Yes
         ▼
  ┌──────────────────┐
  │Group is disabled?│──Yes──► DENIED (Group Override)
  └───────┬──────────┘
          │ No
          ▼
  ┌─────────────────────┐
  │Topic+Channel enabled│──Yes──► ALLOWED ✓
  └───────┬─────────────┘
          │ No
          ▼
       DENIED (Default)
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/pri2003yam/notification-preference-service.git
cd notification-preference-service

# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start
```

The server will start on `http://localhost:3000`

## 📡 API Documentation

### Base URL: `http://localhost:3000`

### All Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |
| POST | `/organizations` | Create organization |
| GET | `/organizations` | Get all organizations |
| GET | `/organizations/:id` | Get organization by ID |
| GET | `/organizations/:orgId/users` | Get users in organization |
| POST | `/organizations/users` | Create user |
| POST | `/notifications/groups` | Create notification group |
| GET | `/notifications/groups` | Get all groups |
| POST | `/notifications/topics` | Create topic |
| GET | `/notifications/topics` | Get all topics |
| GET | `/notifications/preferences/:userId` | Get user preferences |
| POST | `/notifications/preferences/group` | Enable/disable group |
| POST | `/notifications/preferences/topic` | Enable/disable topic+channel |
| POST | `/notifications/check-permission` | Check if notification allowed |

## 🧪 Postman Testing

### Import Collection

1. Open Postman
2. Click **Import**
3. Upload `postman_collection.json` from this repository
4. Start testing!

---

### Test Flow with Screenshots

#### 1️⃣ Health Check
**GET** `http://localhost:3000/health`

<img src="./screenshots/health-check.png" alt="Health Check" width="800"/>

*Expected Response:*
```json
{
  "status": "ok",
  "message": "Notification Preference Service is running"
}
```

---

#### 2️⃣ Check Permission (Default - DENIED)
**POST** `http://localhost:3000/notifications/check-permission`

<img src="./screenshots/check-permission-denied.png" alt="Check Permission Denied" width="800"/>

*Request Body:*
```json
{
  "userId": "user-uuid",
  "topicId": "topic-uuid",
  "channel": "EMAIL"
}
```

*Expected Response:*
```json
{
  "allowed": false,
  "reason": "Topic xxx on channel EMAIL is not enabled for user xxx"
}
```

---

#### 3️⃣ Enable Group Preference
**POST** `http://localhost:3000/notifications/preferences/group`

<img src="./screenshots/enable-group.png" alt="Enable Group" width="800"/>

*Request Body:*
```json
{
  "userId": "user-uuid",
  "groupId": "group-uuid",
  "isEnabled": true
}
```

---

#### 4️⃣ Enable Topic + Channel
**POST** `http://localhost:3000/notifications/preferences/topic`

<img src="./screenshots/enable-topic.png" alt="Enable Topic" width="800"/>

*Request Body:*
```json
{
  "userId": "user-uuid",
  "topicId": "topic-uuid",
  "channel": "EMAIL",
  "isEnabled": true
}
```

---

#### 5️⃣ Check Permission (ALLOWED ✅)
**POST** `http://localhost:3000/notifications/check-permission`

<img src="./screenshots/check-permission-allowed.png" alt="Check Permission Allowed" width="800"/>

*Expected Response:*
```json
{
  "allowed": true,
  "reason": "Topic xxx on channel EMAIL is enabled for user xxx"
}
```

---

### Test Summary

| # | Test | Expected Result |
|---|------|-----------------|
| 1 | Health Check | `status: ok` |
| 2 | Check Permission (initial) | `allowed: false` ❌ |
| 3 | Enable Group | `isEnabled: true` |
| 4 | Enable Topic+Channel | `isEnabled: true` |
| 5 | Check Permission | `allowed: true` ✅ |
| 6 | Disable Group | `isEnabled: false` |
| 7 | Check Permission (override) | `allowed: false` ❌ |

---

## 🎨 Design Patterns

### 1. Repository Pattern
Abstract data access layer allowing easy swap between in-memory and database storage.

```typescript
// Interface - defines contract
interface IGenericRepository<T> {
  create(data: T): Promise<T>;
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  update(id: string, data: Partial<T>): Promise<T | null>;
}

// In-memory implementation
class InMemoryRepository<T> implements IGenericRepository<T> {
  private data: Map<string, T> = new Map();
  // ... implementation
}

// Future: Easily swap to database
class PostgresRepository<T> implements IGenericRepository<T> { ... }
```

### 2. Dependency Injection
NestJS DI container for loose coupling and testability.

```typescript
@Global()
@Module({
  providers: [
    { provide: 'UserRepository', useValue: new InMemoryRepository() },
    { provide: 'OrganizationRepository', useValue: new InMemoryRepository() },
  ],
  exports: ['UserRepository', 'OrganizationRepository'],
})
export class CommonModule {}
```

### 3. DTO Pattern with Validation
Data Transfer Objects with class-validator decorators.

```typescript
class CheckPermissionDto {
  @IsString()
  userId: string;

  @IsString()
  topicId: string;

  @IsEnum(Channel)
  channel: Channel;
}
```

### 4. Service Layer Pattern
Business logic separated from controllers and data access.

```typescript
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('check-permission')
  async checkPermission(@Body() dto: CheckPermissionDto) {
    return this.notificationsService.checkPermission(dto.userId, dto.topicId, dto.channel);
  }
}
```

---

## 📁 Project Structure

```
src/
├── main.ts                      # Application entry point
├── app.module.ts                # Root module
├── common/                      # Shared module
│   ├── common.module.ts
│   ├── dtos/                    # Data Transfer Objects
│   │   ├── check-permission.dto.ts
│   │   ├── create-group.dto.ts
│   │   ├── create-topic.dto.ts
│   │   ├── create-user.dto.ts
│   │   ├── update-group-preference.dto.ts
│   │   └── update-topic-channel-preference.dto.ts
│   ├── enums/                   # Enumerations
│   │   ├── channel.enum.ts      # EMAIL, SMS, PUSH, etc.
│   │   └── role.enum.ts         # ADMIN, CUSTOMER
│   ├── interfaces/              # TypeScript interfaces
│   │   ├── notification-group.interface.ts
│   │   ├── notification-topic.interface.ts
│   │   ├── organization.interface.ts
│   │   ├── user-group-preference.interface.ts
│   │   ├── user-topic-preference.interface.ts
│   │   └── user.interface.ts
│   ├── repositories/            # Data access layer
│   │   ├── generic.repository.ts
│   │   ├── in-memory.repository.ts
│   │   ├── in-memory-user-group-preference.repository.ts
│   │   └── in-memory-user-topic-preference.repository.ts
│   └── services/
│       └── seeding.service.ts   # Auto-seeds test data on startup
├── health/                      # Health check module
│   ├── health.controller.ts
│   └── health.module.ts
├── notifications/               # Core notifications module
│   ├── notifications.controller.ts
│   ├── notifications.module.ts
│   └── notifications.service.ts # Permission logic here
└── organizations/               # Organizations module
    ├── organizations.controller.ts
    ├── organizations.module.ts
    └── organizations.service.ts
```

---

## 🔧 Configuration

### Available Channels
| Channel | Value |
|---------|-------|
| Email | `EMAIL` |
| SMS | `SMS` |
| Push Notification | `PUSH` |
| In-App | `IN_APP` |
| Chat | `CHAT` |
| WhatsApp | `WHATSAPP` |

### User Roles
| Role | Value |
|------|-------|
| Admin | `ADMIN` |
| Customer | `CUSTOMER` |

---

## 🚀 Scripts

```bash
npm start       # Start production server
npm run dev     # Start development server
npm run build   # Build TypeScript
npm test        # Run Jest unit tests (36 tests)
npm run test:cov # Run tests with coverage
npm run lint    # Run ESLint
npm run format  # Run Prettier
```

---

## 🧪 Unit Tests

The project includes comprehensive Jest unit tests for all services.

```bash
npm test
```

**Output:**
```
 PASS  src/organizations/organizations.service.spec.ts
 PASS  src/notifications/notifications.service.spec.ts

Test Suites: 2 passed, 2 total
Tests:       36 passed, 36 total
```

### Test Coverage

| Service | Tests | Coverage |
|---------|-------|----------|
| NotificationsService | 17 | checkPermission, preferences, groups, topics |
| OrganizationsService | 19 | CRUD operations, user management |

---

## 📝 License

ISC

## 👤 Author

**Priyam Raj Jha** - Backend Assignment Submission
