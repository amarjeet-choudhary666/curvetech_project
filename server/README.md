# Curvvtech Smart Device Management Platform - Backend

A comprehensive backend system for managing smart devices, user authentication, and device analytics.

## Features

- **User Management**: Registration, authentication with JWT tokens
- **Device Management**: CRUD operations for smart devices
- **Device Monitoring**: Heartbeat tracking and status monitoring
- **Data Analytics**: Device logs, usage statistics, and health reports
- **Security**: JWT authentication, input validation, and error handling

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod schema validation
- **Error Handling**: Custom API error handling

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn package manager

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd server
npm install
```

### 2. Environment Configuration

Create a `.env` file in the server directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/curvvetech_db"

# JWT Secrets
ACCESS_TOKEN_SECRET="your-super-secret-access-token-key"
REFRESH_TOKEN_SECRET="your-super-secret-refresh-token-key"

# Server
PORT=3000
NODE_ENV=development
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# (Optional) Seed database with sample data
npx prisma db seed
```

### 4. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### 1. User Management

#### POST /auth/signup
Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "role": "user"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "u1",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER",
    "createdAt": "2025-08-20T10:00:00Z",
    "updatedAt": "2025-08-20T10:00:00Z"
  },
  "message": "User created successfully"
}
```

#### POST /auth/login
Authenticate user and receive JWT tokens.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "u1",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER",
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "createdAt": "2025-08-20T10:00:00Z"
  },
  "message": "Login successful"
}
```

### 2. Device Management

#### POST /devices
Register a new smart device.

**Request Body:**
```json
{
  "name": "Living Room Light",
  "type": "light",
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "d1",
    "name": "Living Room Light",
    "type": "light",
    "status": "ACTIVE",
    "lastActiveAt": null,
    "ownerId": "u1",
    "createdAt": "2025-08-20T10:00:00Z",
    "updatedAt": "2025-08-20T10:00:00Z"
  },
  "message": "Device registered successfully"
}
```

#### GET /devices
List all devices with pagination and filtering.

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)
- `type`: Filter by device type
- `status`: Filter by device status (active/inactive)
- `sort`: Sort field (createdAt, updatedAt, lastActiveAt)
- `order`: Sort order (asc, desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "devices": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3,
      "hasNext": true,
      "hasPrev": false
    }
  },
  "message": "Devices retrieved successfully"
}
```

#### PATCH /devices/:id
Update device details.

**Request Body:**
```json
{
  "name": "Updated Device Name",
  "status": "inactive"
}
```

#### DELETE /devices/:id
Remove a device and all associated logs.

#### POST /devices/:id/heartbeat
Update device heartbeat and status.

**Request Body:**
```json
{
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Device heartbeat recorded",
    "last_active_at": "2025-08-20T10:15:30Z"
  },
  "message": "Heartbeat recorded successfully"
}
```

### 3. Data & Analytics

#### POST /devices/:id/logs
Create a log entry for a device.

**Request Body:**
```json
{
  "event": "units_consumed",
  "value": 2.5,
  "timestamp": "2025-08-20T10:00:00Z"
}
```

#### GET /devices/:id/logs
Fetch device logs with limit.

**Query Parameters:**
- `limit`: Number of logs to retrieve (default: 10, max: 100)

**Response:**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "l1",
        "event": "units_consumed",
        "value": 2.5,
        "timestamp": "2025-08-20T08:00:00Z"
      }
    ]
  },
  "message": "Device logs retrieved successfully"
}
```

#### GET /devices/:id/usage
Get aggregated usage statistics.

**Query Parameters:**
- `range`: Time range (e.g., "24h", "7d", default: "24h")

**Response:**
```json
{
  "success": true,
  "data": {
    "device_id": "d2",
    "time_range": "24h",
    "start_time": "2025-08-19T10:00:00Z",
    "end_time": "2025-08-20T10:00:00Z",
    "total_units_last_24h": 15.7
  },
  "message": "Device usage retrieved successfully"
}
```

### 4. Analytics & Reporting

#### GET /analytics/summary
Get device summary statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "total_devices": 5,
    "device_status": {
      "active": 3,
      "inactive": 2
    },
    "device_types": {
      "light": 2,
      "thermostat": 1,
      "smart_meter": 2
    },
    "recent_activity": {
      "logs_last_7_days": 150
    },
    "inactive_devices": 1
  },
  "message": "Device summary retrieved successfully"
}
```

#### GET /analytics/health
Get device health report.

**Response:**
```json
{
  "success": true,
  "data": {
    "devices": [
      {
        "id": "d1",
        "name": "Living Room Light",
        "type": "light",
        "status": "ACTIVE",
        "health_status": "excellent",
        "last_seen": "Less than 1 hour ago",
        "total_logs": 45,
        "created_at": "2025-08-15T10:00:00Z"
      }
    ]
  },
  "message": "Device health report retrieved successfully"
}
```

## Error Handling

The API uses standard HTTP status codes and returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

Common status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `404`: Not Found
- `500`: Internal Server Error

## Database Schema

### Users
- `id`: UUID (Primary Key)
- `name`: String
- `email`: String (Unique)
- `password`: String (Hashed)
- `role`: Enum (USER, ADMIN)
- `refreshToken`: String
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Devices
- `id`: UUID (Primary Key)
- `name`: String
- `type`: String
- `status`: Enum (ACTIVE, INACTIVE)
- `lastActiveAt`: DateTime (Nullable)
- `ownerId`: UUID (Foreign Key to Users)
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Device Logs
- `id`: UUID (Primary Key)
- `event`: String
- `value`: Float (Nullable)
- `timestamp`: DateTime
- `deviceId`: UUID (Foreign Key to Devices)

## Security Features

- **Password Hashing**: Bcrypt with salt rounds
- **JWT Authentication**: Access and refresh tokens
- **Input Validation**: Zod schema validation
- **SQL Injection Protection**: Prisma ORM
- **CORS Protection**: Configurable CORS settings
- **Rate Limiting**: Configurable rate limiting (bonus feature)

## Development

### Scripts

```bash
# Development
npm run dev          # Start with nodemon

# Production
npm start            # Start production server
npm run build        # Build TypeScript

# Database
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
```

### Project Structure

```
src/
├── controller/          # Request handlers
├── routes/             # Route definitions
├── validation/         # Zod schemas
├── utils/              # Utility functions
├── lib/                # Database connection
├── app.ts              # Express app setup
└── index.ts            # Server entry point
```

## Assumptions Made

1. **Device Ownership**: Each device belongs to exactly one user
2. **Authentication**: JWT tokens are used for all protected endpoints
3. **Data Privacy**: Users can only access their own devices and logs
4. **Device Types**: Flexible string-based device types (light, thermostat, smart_meter, etc.)
5. **Logging**: Device logs are immutable and timestamped
6. **Heartbeat**: Devices send periodic status updates
7. **Usage Analytics**: Focus on smart meter consumption and general device activity

## Future Enhancements

- [ ] Rate limiting (100 requests/min per user)
- [ ] Background job for auto-deactivating inactive devices
- [ ] Unit tests with Jest
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Real-time device monitoring with WebSockets
- [ ] Device grouping and organization
- [ ] Advanced analytics and reporting
- [ ] API versioning
- [ ] Swagger/OpenAPI documentation

## License

This project is part of the Curvvtech Backend Developer Assignment.
