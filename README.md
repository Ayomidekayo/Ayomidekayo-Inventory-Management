# Store Management System (Complete)

## Description
This project is a scaffold for a store/inventory management system with:
- Add items (name, type, quantity, date added, added by)
- Release items (released to, quantity released, date released)
- Monthly PDF report of items in/out
- Low-stock notifications (threshold from env)
- JWT authentication (admin & superadmin)

## Quick start
1. Extract the ZIP.
2. Backend:
   - Copy `backend/.env.example` to `backend/.env` and fill your MongoDB Atlas URI and JWT secret.
   - Run:
     ```bash
     cd backend
     npm install
     npm run dev
     ```
3. Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. Register a user (POST /api/auth/register) or use the frontend /register to create an admin.
5. Login at /login and use /items and /add pages.

If you hit errors, paste the terminal output here and I will help debug.
Store Management System

A modern, full-stack inventory and store management application built with the MERN stack (MongoDB, Express, React, Node.js).

This project is designed to help businesses efficiently manage products, track inventory, handle user roles, and monitor operations in real-time. It incorporates authentication, role-based access control, and intuitive dashboards for both admins and regular users.

Key Features

User Authentication & Roles

Secure login and registration.

Role-based access (Admin, Superadmin, User).

Inventory Management

Add, update, and delete products.

Track product quantities, types, and statuses (in/out).

Soft delete items with audit of who performed the action.

Dashboard & Analytics

Admin and user dashboards to monitor inventory, releases, and reports.

Summary statistics and visualizations for quick insights.

Releases & Reports

Manage product releases and generate reports.

Track stock movements and history.

Notifications

Real-time notifications for key inventory events.

Secure Backend

Built with Node.js and Express.

MongoDB database with Mongoose schemas.

JWT-based authentication for secure API access.

Responsive Frontend

Built with React and TailwindCSS.

Intuitive UI for easy navigation and management.

Tech Stack

Frontend: React, React Router, TailwindCSS, Axios

Backend: Node.js, Express.js

Database: MongoDB with Mongoose ORM

Authentication: JWT, bcrypt.js

Other: React Hot Toast for notifications, Framer Motion for animations, CORS enabled