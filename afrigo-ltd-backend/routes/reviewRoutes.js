import express from "express";

import {
  submitReview,
  getApprovedReviews,
} from "../controller/ReviewController.js";

// review routes
const routes = express.Router();

routes.post("/", submitReview);
routes.get("/", getApprovedReviews);

export default routes;
