# Student Management System – Full Stack

A production-deployed full-stack Student Management System built using React, TypeScript, Node.js, Express.js and MongoDB.

## Live Application

- **Frontend:** https://student-management-system-fullstack.vercel.app
- **Backend API:** https://student-management-api-kuzf.onrender.com
- **Health Check:** https://student-management-api-kuzf.onrender.com/api/health
- **GitHub Repository:** https://github.com/what71323-coder/student-management-system-fullstack

## Features

- User Registration and Login
- JWT Authentication
- Protected Routes
- Admin-only Users Page
- Student CRUD Operations
- Search, Filter and Sorting
- Pagination
- Responsive React Interface
- REST API with MongoDB
- Production Deployment using Vercel and Render

## Project Structure

```text
student-management-system-fullstack/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── .gitignore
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

### Deployment
- Vercel – Frontend Hosting
- Render – Backend Hosting
- MongoDB Atlas – Cloud Database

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

Configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
CLIENT_URL=http://localhost:5173
```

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
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`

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

## Screenshots

Add screenshots of the following:

1. Registration Page
2. Login Page
3. Student Dashboard
4. Student List
5. Add/Edit Student
6. Admin Users Page

## Author

Student Management System – Full Stack Project

Developed as part of the MERN Stack Internship.