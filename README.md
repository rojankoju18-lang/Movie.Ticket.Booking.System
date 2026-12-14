# Movie Ticket Booking System

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` to your MongoDB connection string and `JWT_SECRET` to a long random value. Never commit `backend/.env`.
2. In a terminal, start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

   The API connects to MongoDB before it starts listening on port `3000`.
3. In a second terminal, start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   The frontend uses `http://localhost:3000/api` by default. To use another API URL, copy `frontend/.env.example` to `frontend/.env` and update `VITE_API_URL`.

Registration is sent to `POST /api/auth/register`; user passwords are hashed before MongoDB stores them. Sign-in is sent to `POST /api/auth/login` and checks the submitted password against the stored hash.

## Features

- Frontend pages for the landing page, authentication, dashboard, public movies, terms, and admin movie management.
- Registration and login validation on both client and server.
- Movie CRUD at `POST/GET/PUT/DELETE /api/movies`.
- Public users can retrieve movies; only authenticated users with the `admin` role can create, update, or delete movies.
- JWT authentication and role-based route protection.
