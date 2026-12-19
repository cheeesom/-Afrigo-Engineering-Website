import express from "express";
import upload from "../middleware/upload.js";

import {
  adminLogin,
  getAllReviews,
  getPendingReviews,
  approveReview,
  rejectReview,
  changePassword,
  forgotPassword,
  resetPassword,
  getAdminProfile,
  updateAdminProfile,
} from "../controller/AdminController.js";

import protectAdmin from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin login (public route)
router.post("/login", adminLogin);

router.post("/forgotPassword", forgotPassword);

router.patch("/resetPassword/:token", resetPassword);

router.patch("/changePassword", protectAdmin, changePassword);

// Review management (protected routes)
router.get("/reviews", protectAdmin, getAllReviews);

router.get("/reviews/pending", protectAdmin, getPendingReviews);

router.patch("/reviews/:id/approve", protectAdmin, approveReview);

router.patch("/reviews/:id/reject", protectAdmin, rejectReview);

// Admin profile routes

// Admin profile (protected routes)
router.get("/profile", protectAdmin, getAdminProfile);

router.patch(
  "/profile",
  protectAdmin,
  upload.single("profileImage"),
  updateAdminProfile,
);

export default router;
