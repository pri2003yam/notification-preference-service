# Notification Preference Service

A NestJS-based microservice for managing user notification preferences across organizations. This service implements a **default-deny permission model** where users must explicitly opt-in to receive notifications.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Testing](#testing)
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
git clone <repository-url>
cd notification-preference-service

# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start
```

The server will start on `http://localhost:3000`

### Development Mode

```bash
npm run dev
```

## 📡 API Documentation

### Base URL: `http://localhost:3000`

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |

### Organizations

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/organizations` | Create organization |
| GET | `/organizations` | Get all organizations |
| GET | `/organizations/:id` | Get organization by ID |
| GET | `/organizations/:orgId/users` | Get users in organization |
| POST | `/organizations/users` | Create user |

### Notification Groups & Topics

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/notifications/groups` | Create notification group |
| GET | `/notifications/groups` | Get all groups (filter: `?orgId=xxx`) |
| POST | `/notifications/topics` | Create topic under group |
| GET | `/notifications/topics` | Get all topics (filter: `?groupId=xxx`) |

### User Preferences

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notifications/preferences/:userId` | Get user's preferences |
| POST | `/notifications/preferences/group` | Enable/disable group |
| POST | `/notifications/preferences/topic` | Enable/disable topic+channel |

### Permission Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/notifications/check-permission` | Check if notification allowed |

### Request/Response Examples

#### Create Organization
```json
POST /organizations
{
  "name": "TechCorp"
}

Response:
{
  "id": "uuid",
  "name": "TechCorp"
}
```

#### Create User
```json
POST /organizations/users
{
  "orgId": "org-uuid",
  "email": "user@example.com",
  "role": "CUSTOMER"
}
```

#### Create Notification Group
```json
POST /notifications/groups
{
  "orgId": "org-uuid",
  "name": "Promotions"
}
```

#### Create Topic
```json
POST /notifications/topics
{
  "groupId": "group-uuid",
  "name": "Weekly Newsletter"
}
```

#### Enable Group Preference
```json
POST /notifications/preferences/group
{
  "userId": "user-uuid",
  "groupId": "group-uuid",
  "isEnabled": true
}
```

#### Enable Topic + Channel
```json
POST /notifications/preferences/topic
{
  "userId": "user-uuid",
  "topicId": "topic-uuid",
  "channel": "EMAIL",
  "isEnabled": true
}
```

#### Check Permission
```json
POST /notifications/check-permission
{
  "userId": "user-uuid",
  "topicId": "topic-uuid",
  "channel": "EMAIL"
}

Response:
{
  "allowed": true,
  "reason": "Topic xxx on channel EMAIL is enabled for user xxx"
}
```

## 🧪 Testing

### Run Automated Tests

```bash
# Start the server first
npm start

# In another terminal, run the test script
node inline-test.js <userId> <groupId> <topicId>
```

Get the IDs from server startup logs.

### Manual Testing with PowerShell

```powershell
# Health Check
Invoke-RestMethod -Uri "http://localhost:3000/health"

# Check Permission
$body = @{userId="xxx"; topicId="xxx"; channel="EMAIL"} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/notifications/check-permission" -Method POST -Body $body -ContentType "application/json"
```

### Manual Testing with cURL

```bash
# Health Check
curl http://localhost:3000/health

# Create Organization
curl -X POST http://localhost:3000/organizations \
  -H "Content-Type: application/json" \
  -d '{"name": "MyOrg"}'
```

## 🎨 Design Patterns

### 1. Repository Pattern
Abstract data access layer allowing easy swap between in-memory and database storage.

```typescript
// Interface
interface IGenericRepository<T> {
  create(data: T): Promise<T>;
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  update(id: string, data: Partial<T>): Promise<T | null>;
}

// In-memory implementation
class InMemoryRepository<T> implements IGenericRepository<T> { ... }

// Future: Database implementation
class PostgresRepository<T> implements IGenericRepository<T> { ... }
```

### 2. Dependency Injection
NestJS DI container for loose coupling and testability.

```typescript
@Module({
  providers: [
    { provide: 'UserRepository', useValue: new InMemoryRepository() },
  ],
})
```

### 3. DTO Pattern
Data Transfer Objects with validation decorators.

```typescript
class CreateUserDto {
  @IsEmail()
  email: string;

  @IsEnum(Role)
  role: Role;
}
```

### 4. Service Layer Pattern
Business logic separated from controllers and data access.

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
│   │   ├── channel.enum.ts
│   │   └── role.enum.ts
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
│       └── seeding.service.ts   # Test data seeding
├── health/                      # Health check module
│   ├── health.controller.ts
│   └── health.module.ts
├── notifications/               # Notifications module
│   ├── notifications.controller.ts
│   ├── notifications.module.ts
│   └── notifications.service.ts
├── organizations/               # Organizations module
│   ├── organizations.controller.ts
│   ├── organizations.module.ts
│   └── organizations.service.ts
└── tests/                       # Integration tests
    └── integration.test.ts
```

## 🔧 Configuration

### Available Channels
- `EMAIL`
- `SMS`
- `PUSH`
- `IN_APP`
- `CHAT`
- `WHATSAPP`

### User Roles
- `ADMIN`
- `CUSTOMER`

## 📝 License

ISC

## 👤 Author

Backend Assignment Submission
