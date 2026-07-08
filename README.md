# Job Application Tracker

A full-stack job application tracking dashboard built with React, Node.js, Express, Prisma, and SQLite.

## Features

- User registration and login
- JWT authentication
- Create, view, update, and delete job applications
- Edit full application details
- Update application status
- Search applications by company, position, or location
- Filter applications by status
- Dashboard metrics for total applications, applied, OA received, interviews, and offers

## Tech Stack

- Frontend: React, Vite, Axios
- Backend: Node.js, Express
- Database: SQLite
- ORM: Prisma
- Authentication: JWT, bcrypt

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Applications

- `GET /api/applications`
- `POST /api/applications`
- `PUT /api/applications/:id`
- `DELETE /api/applications/:id`

## Local Setup

### Backend

```bash
cd backend
npm install
npx prisma generate
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file inside the `backend` folder:

```env
PORT=5001
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secret_key"
```