# Live CRM Notification System

A full-stack CRM-style assignment project with companies, contacts, role-based
ownership assignments, persisted notifications, and live per-user notification
delivery.

The core flow is:

1. An admin selects or creates a company/contact.
2. The admin assigns that company/contact to a user with a role.
3. The assigned user receives an instant live notification.
4. The notification is stored in PostgreSQL and can be viewed later.
5. The user can mark notifications as read.
6. A background job can create reminder notifications.

## Features

- User authentication with JWT.
- `ADMIN` and `USER` roles.
- Company and contact management.
- Contacts can belong to companies.
- Assignments can target either a company or a contact.
- Assignment roles: `OWNER`, `COLLABORATOR`, `VIEWER`.
- Live notifications with Socket.io.
- User-specific delivery through private socket rooms.
- Persisted notification history in PostgreSQL.
- Unread notification count.
- Mark one notification as read.
- Mark all notifications as read.
- Background reminder job using `node-cron`.
- Simple React UI for the full demo flow.

## Tech Stack

**Backend**

- Node.js
- Express
- PostgreSQL
- Sequelize
- Socket.io
- JWT authentication
- node-cron

**Frontend**

- React
- Vite
- React Router
- Axios
- socket.io-client

## Architecture Summary

The project is split into a backend API and a static React frontend.

```text
live-notification-system/
|-- backend/
|   |-- src/
|   |   |-- config/       Database and Sequelize CLI config
|   |   |-- controllers/  HTTP request handlers
|   |   |-- jobs/         Background reminder job
|   |   |-- middleware/   Auth, roles, and error handling
|   |   |-- migrations/   Database schema migrations
|   |   |-- models/       Sequelize models and associations
|   |   |-- routes/       API routes
|   |   |-- seeders/      Demo users and sample CRM data
|   |   |-- services/     Business logic
|   |   |-- sockets/      Socket.io setup and per-user delivery
|   |   |-- app.js
|   |   `-- server.js
|   |-- .env.example
|   `-- package.json
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- services/
|   |   `-- App.jsx
|   |-- .env.example
|   `-- package.json
`-- docker-compose.yml
```

Controllers stay thin and call service modules for business logic. Assignment
creation calls the notification service, and the background reminder job uses
the same notification service. This keeps notification persistence and live
delivery in one path.

## Data Model

- **User**: application user with `ADMIN` or `USER` role.
- **Company**: CRM company record.
- **Contact**: CRM contact record, optionally linked to a company.
- **Assignment**: links a user to a company or contact with a role.
- **Notification**: persisted user notification with type, message, metadata,
  read state, and created time.

## Real-Time Notification Design

Socket.io is used for live delivery.

Each socket connection sends the same JWT used by the REST API. The backend
verifies the token and joins that socket to a private room named `user:{id}`.
When a notification is created, the backend emits only to that user's room.

This means:

- The assigned user receives the notification instantly.
- Other users do not receive that notification.
- Notifications are saved in PostgreSQL before delivery.
- If the user is offline, the notification still appears when they log in later.

The backend does not use a global notification broadcast for assignment
notifications.

## Background Process

The background job in `backend/src/jobs/reminder.job.js` runs every minute.

For demo purposes, assignments older than about 2 minutes receive a follow-up
`REMINDER` notification. The job uses the same persisted notification service
as the assignment flow, so background notifications are also saved and delivered
to the correct user.

## Assumptions and Tradeoffs

- The assignment is intentionally open-ended, so the schema and role names are
  kept simple.
- Only admins can create companies, contacts, and assignments.
- Any authenticated user can view CRM records and manage their own
  notifications.
- Duplicate assignments are allowed because the assignment prompt did not
  require uniqueness rules.
- The reminder delay is short so reviewers can test the background process
  quickly.
- Live notifications are implemented with WebSockets through Socket.io.
- Email/SMS notifications are out of scope.

## Local Setup

### 1. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:5432` with:

- User: `postgres`
- Password: `postgres`
- Database: `crm_notify`

### 2. Start the Backend

```bash
cd backend
cp .env.example .env
npm install
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

Health check:

```text
GET http://localhost:5000/health
```

### 3. Start the Frontend

Open a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## Seed Accounts

All seeded accounts use this password:

```text
password123
```

| Email | Role |
| --- | --- |
| `admin@demo.com` | `ADMIN` |
| `jane@demo.com` | `USER` |
| `raj@demo.com` | `USER` |

Seed data also includes:

- Companies: Acme Corp, Globex Inc
- Contacts: Alice Johnson, Bob Lee

## Demo Flow

Use two browser sessions, two browsers, or one normal window and one incognito
window.

1. Open `http://localhost:5173`.
2. Log in as `admin@demo.com`.
3. In the other browser session, log in as `jane@demo.com`.
4. In the admin session, select Jane in the assignment form.
5. Select a company or contact.
6. Choose a role.
7. Click **Assign & notify**.
8. The admin sees a confirmation toast.
9. Jane's notification bell updates without a page refresh.
10. Jane opens the notification list and sees the assignment notification.
11. Jane clicks **Mark as read** and the unread count drops.
12. Wait about 2 minutes to see the background reminder notification.
13. Log in as `raj@demo.com` to confirm Raj does not receive Jane's
    notification.

## API Reference

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a user |
| `POST` | `/api/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/users` | Any user | List users for assignment dropdown |
| `GET` | `/api/companies` | Any user | List companies |
| `POST` | `/api/companies` | Admin | Create company |
| `PUT` | `/api/companies/:id` | Admin | Update company |
| `DELETE` | `/api/companies/:id` | Admin | Delete company |
| `GET` | `/api/contacts` | Any user | List contacts |
| `POST` | `/api/contacts` | Admin | Create contact |
| `PUT` | `/api/contacts/:id` | Admin | Update contact |
| `DELETE` | `/api/contacts/:id` | Admin | Delete contact |
| `GET` | `/api/assignments?targetType=&targetId=` | Any user | List assignments for a target |
| `POST` | `/api/assignments` | Admin | Create assignment and notification |
| `GET` | `/api/notifications` | Any user | List own notifications |
| `GET` | `/api/notifications/unread-count` | Any user | Get own unread count |
| `PATCH` | `/api/notifications/:id/read` | Any user | Mark one notification as read |
| `PATCH` | `/api/notifications/read-all` | Any user | Mark all own notifications as read |

## API Demo With curl

Login as admin:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@demo.com","password":"password123"}'
```

Login as Jane:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@demo.com","password":"password123"}'
```

Create an assignment as admin:

```bash
curl -X POST http://localhost:5000/api/assignments \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId":2,"targetType":"COMPANY","targetId":1,"role":"OWNER"}'
```

View Jane's notifications:

```bash
curl http://localhost:5000/api/notifications \
  -H "Authorization: Bearer JANE_TOKEN"
```

Mark a notification as read:

```bash
curl -X PATCH http://localhost:5000/api/notifications/1/read \
  -H "Authorization: Bearer JANE_TOKEN"
```

## GitHub Push Guide

Before pushing:

- Make sure real `.env` files are not committed.
- Commit `.env.example` files because reviewers need them.
- Run the frontend checks:

```bash
cd frontend
npm run build
npm run lint
```

Then push:

```bash
git init
git add .
git commit -m "Build live CRM notification system"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/live-notification-system.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## Deployment Guide

Recommended free-tier setup:

- **Neon** for PostgreSQL.
- **Render** for the Node/Express/Socket.io backend.
- **Vercel** for the React/Vite frontend.

This split is important. Vercel can host the frontend as a static site because
the browser connects to the Render backend for REST APIs and Socket.io. Do not
deploy the Socket.io backend as Vercel serverless functions, because the backend
needs a long-running server for live WebSocket connections.

### 1. Create the Neon Database

1. Create a free Neon project.
2. Copy the PostgreSQL connection string.
3. Use it as the backend `DATABASE_URL`.

### 2. Deploy the Backend on Render

Create a new Render Web Service from the GitHub repository.

Use:

```text
Root Directory: backend
Build Command: npm install
Start Command: npm start
```

Set these environment variables on Render:

```env
DATABASE_URL=your_neon_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_ORIGIN=https://your-vercel-app.vercel.app
NODE_ENV=production
```

After the backend is deployed, run database setup against the deployed database:

```bash
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

If Render shell access is not available on the free tier, run those commands
from your local `backend` folder after temporarily setting your local
`DATABASE_URL` to the Neon connection string.

Render free services may sleep after inactivity, so the first request after a
quiet period can take about a minute to wake up.

### 3. Deploy the Frontend on Vercel

Create a new Vercel project from the same GitHub repository.

Use:

```text
Root Directory: frontend
Build Command: npm run build
Output Directory: dist
```

Set these environment variables on Vercel:

```env
VITE_API_URL=https://your-render-backend.onrender.com/api
VITE_SOCKET_URL=https://your-render-backend.onrender.com
```

After Vercel gives you the final frontend URL, update the backend's
`CLIENT_ORIGIN` value on Render and redeploy the backend.

### 4. Fill In Deployed URLs

After deployment, replace these placeholders:

```text
Frontend URL: https://your-vercel-app.vercel.app
Backend API URL: https://your-render-backend.onrender.com/api
```

## Deployed URLs

Frontend URL:

```text
TODO: add Vercel URL after deployment
```

Backend API URL:

```text
TODO: add Render API URL after deployment
```

## Final Verification Checklist

- Admin can log in.
- Jane can log in in a second browser session.
- Admin can create/select a company or contact.
- Admin can assign it to Jane with a role.
- Admin sees the assignment confirmation toast.
- Jane receives the live notification without refreshing.
- Jane can open the notification list.
- Jane can mark the notification as read.
- Raj does not receive Jane's notification.
- A reminder notification appears after about 2 minutes.
- Notifications remain visible after logout/login because they are stored in
  PostgreSQL.
