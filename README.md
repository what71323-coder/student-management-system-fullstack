# Student Management System – Full Stack

[![Student Management System CI](https://github.com/what71323-coder/student-management-system-fullstack/actions/workflows/ci.yml/badge.svg)](https://github.com/what71323-coder/student-management-system-fullstack/actions/workflows/ci.yml)

A production-deployed full-stack Student Management System built using React, TypeScript, Node.js, Express.js and MongoDB.

## Live Application

- **Frontend:** https://student-management-system-fullstack.vercel.app
- **Backend API:** https://student-management-api-kuzf.onrender.com
- **Health Check:** https://student-management-api-kuzf.onrender.com/api/health
- **GitHub Repository:** https://github.com/what71323-coder/student-management-system-fullstack

## Features

### Authentication and Authorization
- User Registration and Login
- JWT Authentication
- Protected Routes
- Admin-only Users Page

### Student Management
- Student CRUD Operations
- Search, Filter and Sorting
- Pagination
- Responsive React Interface

### Profile Image and File Management – Day 41
- Upload student profile images
- Cloudinary cloud image storage
- Image preview before uploading
- Upload progress indicator
- Replace existing profile images
- Remove profile images
- Persistent image URLs stored in MongoDB
- JPEG, PNG and WEBP image support
- Maximum upload size: 5 MB
- File validation and error handling
- Automatic cleanup of replaced or deleted Cloudinary images

### Development and Deployment
- REST API with MongoDB
- Automated Backend API Testing
- GitHub Actions CI Pipeline
- Production Deployment using Vercel and Render

## Project Structure

```text
student-management-system-fullstack/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── client/
│   ├── src/
│   ├── public/
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   ├── tests/
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Technologies Used

### Frontend
- React
- TypeScript
- Vite
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Multer

### Image Storage
- Cloudinary
- Cloudinary Node.js SDK

### Testing
- Jest
- Supertest
- MongoDB Memory Server

### CI/CD
- GitHub Actions
- Node.js
- npm

### Deployment
- Vercel – Frontend Hosting
- Render – Backend Hosting
- MongoDB Atlas – Cloud Database
- Cloudinary – Image Storage

## Local Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/what71323-coder/student-management-system-fullstack.git

cd student-management-system-fullstack
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example`.

Configure your backend environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Use the MongoDB environment variable name expected by your backend configuration.

Create a Cloudinary account to obtain your Cloudinary credentials.

Start backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create `.env` using `.env.example`.

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Student Profile Image API

All image upload endpoints require JWT authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/upload/students/:id/image` | Upload or replace student profile image |
| DELETE | `/api/upload/students/:id/image` | Remove student profile image |

### Upload Details

- Request content type: `multipart/form-data`
- Form field name: `image`
- Supported formats: JPEG, PNG and WEBP
- Maximum file size: 5 MB
- Images are stored in Cloudinary.
- Image URL and Cloudinary public ID are saved in MongoDB.

## Backend API Testing

The backend uses Jest and Supertest for automated API testing.

### Test Coverage

- Application welcome and health endpoints
- User registration
- Login authentication
- Missing and invalid input validation
- Duplicate email registration
- JWT authentication
- Protected student routes
- Student creation, retrieval, update and deletion
- Unauthorized access
- Admin role authorization
- Password security checks
- Temporary MongoDB database connection

### Run Backend Tests

```bash
cd server
npm install
npm test
```

To run tests in watch mode:

```bash
npm run test:watch
```

### Isolated Test Database

Tests use `mongodb-memory-server` to create a temporary MongoDB database.

- Tests do not use the production MongoDB database.
- Test data is isolated from live application data.
- A test-only JWT secret is used.
- The temporary database is disconnected and stopped after testing.

No production database credentials are required to run the automated tests.

## GitHub Actions – Continuous Integration

GitHub Actions automatically checks the project whenever code is pushed to the `main` branch or a pull request targets `main`.

### Workflow File

`.github/workflows/ci.yml`

### Backend CI Job

1. Checks out the repository.
2. Sets up Node.js 22.
3. Installs backend dependencies using `npm ci`.
4. Runs automated backend tests using `npm test`.

### Frontend CI Job

1. Checks out the repository.
2. Sets up Node.js 22.
3. Installs frontend dependencies using `npm ci`.
4. Runs the production build using `npm run build`.

The workflow reports failure if either job fails.

**GitHub Actions Status:**

https://github.com/what71323-coder/student-management-system-fullstack/actions

## Main API Routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get logged-in user |
| GET | `/api/students` | Get students |
| POST | `/api/students` | Create student |
| PUT/PATCH | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| GET | `/api/admin/users` | Admin users list |

Protected routes require a valid JWT Bearer token. Admin routes require admin authorization.

## Production Deployment

### Backend – Render

- Connect the GitHub repository.
- Configure the backend root directory.
- Add production environment variables.
- Connect MongoDB Atlas.
- Add Cloudinary credentials.
- Deploy the Node.js/Express application.

### Frontend – Vercel

- Connect the GitHub repository.
- Set Root Directory to `client`.
- Build Command: `npm run build`
- Output Directory: `dist`
- Configure `VITE_API_URL` with the deployed backend API URL.
- Deploy the React application.

## Environment Variables

Never commit real `.env` files or secrets to GitHub.

### Backend

- `PORT`
- `MONGO_URI` (or the variable name used in your backend configuration)
- `JWT_SECRET`
- `CLIENT_URL`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

### Frontend

- `VITE_API_URL`

Use placeholder values in `.env.example` files.

## Production Verification

- Backend health endpoint verified.
- User registration and login tested.
- JWT authentication tested.
- Student CRUD operations tested.
- Search, filter, sorting and pagination tested.
- Frontend and backend deployed successfully.

### Day 41 – Local Verification

- Student profile image upload tested.
- Image preview tested.
- Upload progress tested.
- Existing image replacement tested.
- Image removal tested.
- Image persistence after page refresh tested.
- Frontend production build completed successfully.

**Note:** Day 41 image upload functionality has been tested locally. Production verification of the new image upload feature requires deployment with Cloudinary environment variables configured.

## Screenshots

Add screenshots of the following:

1. Registration Page
2. Login Page
3. Student Dashboard
4. Student List
5. Add/Edit Student
6. Admin Users Page
7. Backend API Test Results
8. GitHub Actions Successful Workflow
9. Student Profile Image Upload
10. Image Preview and Upload Progress

## Author

Student Management System – Full Stack Project

Developed as part of the MERN Stack Internship.
---

## Real-Time Updates and Notifications – Day 42

The application uses Socket.IO to provide real-time student updates and user-specific notifications without requiring a page refresh.

### Socket.IO Features

- Real-time student creation events.
- Real-time student update events.
- Real-time student deletion events.
- JWT authentication for Socket.IO connections.
- Authenticated users join their own private notification rooms.
- Automatic socket reconnection.
- Socket connection and disconnection handling.
- User-specific notification delivery.

### Technologies

- Socket.IO – Backend real-time communication.
- socket.io-client – React frontend connection.
- JWT – Socket authentication.
- MongoDB and Mongoose – Persistent notification storage.

### Socket Authentication

The frontend connects to the Socket.IO server using the JWT token:

```javascript
io(SOCKET_URL, {
    auth: {
        token: jwtToken
    }
});
```

The backend validates the token and associates the authenticated user with a private room.

Users who are not authenticated cannot access authenticated socket features.

### Real-Time Socket Events

| Event | Purpose |
|---|---|
| `student:created` | Broadcast when a student is created |
| `student:updated` | Broadcast when a student is updated |
| `student:deleted` | Broadcast when a student is deleted |
| `notification:new` | Deliver a new notification to its recipient |

Student event payloads contain student information. Notification events contain the newly created notification record.

### Notification REST API

All notification endpoints require JWT authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/notifications` | Fetch notifications |
| GET | `/api/notifications/unread-count` | Get unread notification count |
| PATCH | `/api/notifications/read-all` | Mark all notifications as read |
| PATCH | `/api/notifications/:id/read` | Mark a notification as read |

### Notification Features

- Persistent notifications stored in MongoDB.
- Notification recipient identification.
- Student created, updated and deleted notification types.
- Read and unread notification status.
- Unread notification counter.
- Mark individual notification as read.
- Mark all notifications as read.
- Notification history retrieval.
- Users do not receive notifications for their own student actions.

### Environment Configuration

Backend `.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
CLIENT_URL=http://localhost:5173
```

Frontend `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Optional frontend Socket.IO URL:

```env
VITE_SOCKET_URL=http://localhost:5000
```

If `VITE_SOCKET_URL` is not configured, the frontend can derive the socket server URL from `VITE_API_URL`.

Never commit real environment variables or credentials to GitHub.

### Run the Application

Backend:

```bash
cd server
npm install
npm run dev
```

Frontend (open another terminal):

```bash
cd client
npm install
npm run dev
```

### Day 42 Manual Testing Checklist

- [ ] Socket connection established after login.
- [ ] Student creation updates other connected users.
- [ ] Student update reaches other connected users.
- [ ] Student deletion reaches other connected users.
- [x] New notification received successfully.
- [x] Mark notification as read.
- [x] Mark all notifications as read.
- [x] Socket disconnects after logout.
- [x] Socket reconnects after backend restart.

### Day 42 Build Verification

- Frontend production build completed successfully.
- Socket.IO connection tested.
- Notification delivery tested.
- Notification read status tested.
- Logout disconnection tested.
- Automatic reconnection tested.

Additional screenshots and final multi-user verification should be included before final project submission.

