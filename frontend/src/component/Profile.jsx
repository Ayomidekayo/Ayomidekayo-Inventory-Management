import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Profile = () => {
  const [user, setUser] = useState({ _id: "", name: "", email: "" });
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchUserProfile = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUser(res.data);
      setFormData({ name: res.data.name, email: res.data.email, password: "" });
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error(error.response?.data?.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.name === user.name && formData.email === user.email && formData.password === "") {
      toast.info("No changes detected.");
      return;
    }

    try {
      const res = await axios.put(
        `http://localhost:5000/api/users/profile/update`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        toast.success("Profile updated successfully!");
        setUser(res.data.user);
        setEditMode(false);
        setFormData({ ...formData, password: "" });
      } else {
        toast.error(res.data.message || "Failed to update profile.");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.response?.data?.message || "Server error while updating profile.");
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.split(" ");
    return parts.map((n) => n[0]?.toUpperCase()).join("").slice(0, 2);
  };

  // ✅ Shimmer skeleton loader for profile card
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-full max-w-md p-6 bg-white rounded-2xl shadow-lg space-y-4">
          <div className="w-24 h-24 rounded-full bg-gray-300 animate-shimmer mx-auto"></div>
          <div className="h-6 bg-gray-300 animate-shimmer rounded w-3/4 mx-auto"></div>
          <div className="h-4 bg-gray-300 animate-shimmer rounded w-1/2 mx-auto"></div>
          <div className="space-y-3 mt-6">
            <div className="h-10 bg-gray-300 animate-shimmer rounded"></div>
            <div className="h-10 bg-gray-300 animate-shimmer rounded"></div>
            <div className="h-10 bg-gray-300 animate-shimmer rounded"></div>
          </div>
          <div className="flex justify-between mt-6">
            <div className="h-10 bg-gray-300 animate-shimmer rounded w-24"></div>
            <div className="h-10 bg-gray-300 animate-shimmer rounded w-24"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-100 to-gray-200 min-h-screen p-6">
      <ToastContainer position="top-right" autoClose={2500} />
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-gray-100"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
            {getInitials(user.name)}
          </div>
          <h2 className="text-xl font-semibold mt-3 text-gray-800">{user.name}</h2>
          <p className="text-gray-500">{user.email}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={!editMode}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition-all ${
                editMode ? "border-blue-500 focus:ring-2 focus:ring-blue-300" : "border-gray-300 bg-gray-100"
              }`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={!editMode}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition-all ${
                editMode ? "border-blue-500 focus:ring-2 focus:ring-blue-300" : "border-gray-300 bg-gray-100"
              }`}
            />
          </div>

          {editMode && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Change Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Leave blank to keep current password"
                className="w-full px-4 py-2 border rounded-lg border-blue-500 focus:ring-2 focus:ring-blue-300"
              />
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-between">
          {editMode ? (
            <>
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setFormData({ name: user.name, email: user.email, password: "" });
                }}
                className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setEditMode(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              Edit Profile
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default Profile;
