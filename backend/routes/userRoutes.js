import express from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateOwnProfile,
  getUserProfile,
} from "../controllers/userController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// Protect all routes
router.use(protect);

// Admins / Superadmins
router.get("/", adminOnly(["admin", "superadmin"]), getAllUsers);
// ✅ Must come before "/:id"
router.get('/profile', protect, getUserProfile);

// Existing route
router.get('/:id', protect, getUserById);

// Logged-in users

router.put("/profile/update", updateOwnProfile);

// Superadmin only
router.post("/", adminOnly(["superadmin"]), createUser);
router.put("/:id", adminOnly(["superadmin"]), updateUser);
router.delete("/:id", adminOnly(["superadmin"]), deleteUser);

export default router;
