import React from "react";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ✅ Components
import Navbar from "./component/Navbar";
import Root from "./component/Root";
import ProtectedRoutes from "./utilis/ProtectedRoutes";

// ✅ Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Items from "./pages/Items";

// ✅ Admin Components
import Item from "./component/Item";
import Logout from "./component/Logout";
import Report from "./component/Report";
import Release from "./component/Release";
import Notification from "./component/Notification";
import User from "./component/User";
import Profile from "./component/Profile";
import AdminDashboard from "./component/AdminDashboard";
import ItemDetail from "./component/ItemDetail";


export default function App() {
  return (
    <>
      {/* 🔹 Global Navbar */}
      <Navbar />

      {/* 🔹 Toast Notifications */}
      <ToastContainer position="top-right" autoClose={3000} />

      {/* 🔹 Main Content Wrapper */}
      <main className="pt-20 px-4 md:px-8 bg-gray-50 min-h-screen transition-all duration-500">
        {/* Routes */}
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Root />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/items" element={<Items />} />
         



          {/* Admin Dashboard (Protected) */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoutes requireRole={["admin", "superadmin"]}>
                <Dashboard />
              </ProtectedRoutes>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="items" element={<Item />} />
            <Route path="notifications" element={<Notification />} />
            <Route path="releases" element={<Release />} />
            <Route path="reports" element={<Report />} />
            <Route path="users" element={<User />} />
            <Route path="profile" element={<Profile />} />
            <Route path="logout" element={<Logout />} />
            <Route path="items/:id" element={<ItemDetail />} />
          </Route>

          {/* User Dashboard (Protected) */}
          <Route
            path="/user-dashboard"
            element={
              <ProtectedRoutes requireRole={["user"]}>
                <Dashboard />
              </ProtectedRoutes>
            }
          >
            <Route path="items" element={<Item />} />
            <Route path="notifications" element={<Notification />} />
            <Route path="releases" element={<Release />} />
            <Route path="profile" element={<Profile />} />
            <Route path="items/:id" element={<ItemDetail />} />
            <Route path="logout" element={<Logout />} />
          </Route>

          {/* Unauthorized Page */}
          <Route path="/unauthorized" element={<h1>Unauthorized Access</h1>} />
        </Routes>
      </main>
    </>
  );
}
