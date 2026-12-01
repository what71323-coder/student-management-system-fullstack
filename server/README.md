# Student Management REST API

A RESTful backend application built using **Node.js, Express.js, MongoDB, and Mongoose** to manage student records. This project includes CRUD operations, JWT authentication, role-based authorization, advanced query features, centralized error handling, and API documentation using Swagger.

## Project Overview

The Student Management REST API provides:

- Create, retrieve, update, and delete student records.
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based authorization for Admin users.
- Get the logged-in user's profile.
- Change user password.
- Admin-only access to registered users.
- Search students by name, email, or course.
- Filter students by course and enrollment year.
- Sort student records.
- Pagination with metadata.
- Centralized error handling.
- Swagger API documentation.

## Technologies Used

- Node.js
- Express.js
- JavaScript
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- dotenv
- Nodemon
- Swagger UI Express
- Swagger JSDoc
- Postman
- Git & GitHub

## Project Structure

```text
student-management-api/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   │   ├── Student.js
│   │   └── User.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── adminMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── notFoundMiddleware.js
│   │   └── logger.js
│   ├── routes/
│   │   ├── studentRoutes.js
│   │   ├── authRoutes.js
│   │   └── adminRoutes.js
│   ├── docs/
│   │   └── swagger.js
│   └── app.js
│
├── server.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to Project Folder

```bash
cd student-management-api
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_SECRET_KEY
```

Replace the placeholder values with your own MongoDB connection string and JWT secret.

**Important:** Never upload your `.env` file or secret keys to GitHub.

### 5. Start Development Server

```bash
npm run dev
```

### 6. Start Production Server

```bash
npm start
```

The server will run at:

`http://localhost:5000`

## API Documentation

Swagger documentation is available at:

`http://localhost:5000/api-docs/`

OpenAPI JSON specification:

`http://localhost:5000/api-docs.json`

The API specification can also be imported into Postman.

## API Endpoints

Base URL: `http://localhost:5000`

### General Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/api/health` | Check server status |

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login and get JWT token | Public |
| GET | `/api/auth/me` | Get logged-in user profile | Authenticated |
| PUT | `/api/auth/change-password` | Change user password | Authenticated |

### Student Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/students` | Get students with search, filters, sorting and pagination | Authenticated |
| POST | `/api/students` | Create a student | Authenticated |
| GET | `/api/students/:id` | Get student by ID | Authenticated |
| PUT | `/api/students/:id` | Update student | Authenticated |
| DELETE | `/api/students/:id` | Delete student | Authenticated |
| GET | `/api/students/search` | Search students | Authenticated |
| GET | `/api/students/count` | Get total student count | Authenticated |

### Admin Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/admin/users` | Get all registered users | Admin |

## Search, Filtering, Sorting and Pagination

The student listing endpoint supports advanced query parameters.

Endpoint:

`GET /api/students`

### Search

```text
/api/students?search=Raj
```

Search students by name, email, or course.

### Filtering

```text
/api/students?course=BCA
```

Filter by course.

```text
/api/students?enrollmentYear=2024
```

Filter by enrollment year.

### Sorting

```text
/api/students?sortBy=name&order=asc
```

Supported sorting fields:

- name
- email
- course
- enrollmentYear

### Pagination

```text
/api/students?page=1&limit=5
```

### Combined Query

```text
/api/students?search=Raj&course=BCA&enrollmentYear=2024&sortBy=name&order=asc&page=1&limit=5
```

Pagination response includes:

- currentPage
- totalPages
- totalRecords
- pageSize

## Authentication

This project uses JSON Web Tokens (JWT) to protect API endpoints.

1. Register a user.
2. Login using email and password.
3. Receive a JWT token.
4. Send the token in the Authorization header.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Passwords are hashed using bcrypt before being stored in the database.

Admin routes require an authenticated user with the Admin role.

## Database

This project uses **MongoDB Atlas** with Mongoose.

Database name:

`student_management`

The application stores:

- Student records
- User accounts
- Hashed passwords
- User roles
- Created and updated timestamps

Unlike the earlier in-memory implementation, MongoDB provides persistent data storage.

## Middleware and Error Handling

The project includes:

- Custom request logging middleware.
- JWT authentication middleware.
- Admin authorization middleware.
- Centralized 404 handling.
- Global error-handling middleware.
- JSON request body parsing.
- Input validation.
- Consistent JSON error responses.

## API Testing with Postman

API endpoints can be tested using Postman.

Testing areas include:

- User registration and login.
- JWT authentication.
- Protected student routes.
- Student CRUD operations.
- Admin authorization.
- Search and filtering.
- Sorting and pagination.
- Invalid query parameters.
- Error responses.

**Postman Collection:** Student Management REST API

## Learning Outcomes

Through this project, I learned:

- Node.js and Express.js backend development.
- REST API architecture.
- MongoDB and Mongoose integration.
- CRUD operations.
- Password hashing with bcrypt.
- JWT authentication.
- Role-based authorization.
- Middleware implementation.
- Search, filtering, sorting and pagination.
- Centralized error handling.
- Swagger API documentation.
- API testing using Postman.
- Git and GitHub workflow.

## Author

**Raj Singh**

BCA Student | Web Development Intern

## Project Status

**Completed - Advanced Student Management REST API (Day 37)**

Built as part of my Web Development Internship.
