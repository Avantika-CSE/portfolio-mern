# Portfolio (MERN): frontend + backend + admin panel

## 1. Backend  (folder: backend)
1. cd backend  ->  npm install
2. Copy .env.example to .env and fill it in (MongoDB, secrets and email are set up step by step with Claude).
3. npm run create-admin   (creates your one admin account from ADMIN_EMAIL / ADMIN_PASSWORD; then remove ADMIN_PASSWORD from .env)
4. npm run dev            (API on http://localhost:5000, test: /api/health)

## 2. Frontend  (folder: frontend)
1. cd frontend  ->  npm install
2. npm run dev   (website on http://localhost:5173; /api is forwarded to the backend)
Admin panel: http://localhost:5173/admin/login

Run both at the same time in two terminals. The website shows "Cannot reach the server" until the backend is running.

## What is where
- backend/src/routes: public (visitors), auth (login), admin (protected). backend/src/controllers, models, middleware, utils.
- frontend/src/api.js: all public API calls. frontend/src/admin: the admin panel.
- No sample data: everything on the website comes from the database. Add content from the admin panel.
