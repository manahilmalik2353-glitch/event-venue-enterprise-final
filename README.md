# GrandVenues: Multi-Branch Event Venue Management System

Enterprise Systems Semester Project (BSIT F23)
Tech: React (Vite), Node.js, Express, MySQL

## What it does
One central database for many branches. Each branch sees only its own data.
Roles: Super Admin, Branch Admin, Branch User.

## Requirements
- Node.js 18 or newer
- MySQL 8 (running on localhost)

## How to run

### 1. Backend
```
cd backend
npm install
```
Create a file named `.env` inside `backend` (copy from `.env.example`) and put your MySQL password:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=event_venue_db
JWT_SECRET=any_long_random_text
CLIENT_URL=http://localhost:5173
```
Create the database and dummy data (3 branches):
```
npm run seed
npm run dev
```
Backend runs on http://localhost:5000

### 2. Frontend (new terminal)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Test logins (password for all: admin123)
| Role | Email | Branch |
|---|---|---|
| Super Admin | super@venue.com | All branches |
| Branch Admin | branch@venue.com | Islamabad |
| Branch Admin | lahore@venue.com | Lahore |
| Branch Admin | karachi@venue.com | Karachi |
| Branch User | staff@venue.com | Islamabad |

## Security features
- Passwords stored as bcrypt hashes
- Login lock for 15 minutes after 5 wrong passwords
- Role and branch checked on the server for every request
- SQL injection protection (parameterized queries)
- Login and data changes written to activity_logs

## Folder structure
- `backend/` Express API (controllers, routes, middleware, schema.sql, seed.js)
- `frontend/` React website

## Reset the demo data
Run `npm run seed` inside `backend` (this clears Member 1 tables and refills them).