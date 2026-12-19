import express from "express";
import upload from "../middleware/upload.js";
import {
  createProject,
  getAllProjects,
  getPublishedProjects,
  updateProject,
  publishProject,
  unpublishProject,
  deleteProject,
} from "../controller/projectController.js";

import protectAdmin from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/", getPublishedProjects);

// Admin routes
router.post("/", protectAdmin, upload.array("images", 10), createProject);

router.get("/admin", protectAdmin, getAllProjects);

router.patch("/:id", protectAdmin, upload.array("images", 10), updateProject);

router.patch("/:id/publish", protectAdmin, publishProject);

router.patch("/:id/unpublish", protectAdmin, unpublishProject);

router.delete("/:id", protectAdmin, deleteProject);

export default router;
