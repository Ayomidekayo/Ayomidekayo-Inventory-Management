import express from "express";
import {
  createRelease,
  getReleases,
  getReleaseById,
  updateRelease,
  deleteRelease,
} from "../controllers/releaseController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// ✅ CRUD endpoints
router.post("/", protect, createRelease);
router.get("/", protect, getReleases);
router.get("/:id", protect, getReleaseById);
router.put("/:id", protect, updateRelease);
router.delete("/:id", protect, deleteRelease);

export default router;
