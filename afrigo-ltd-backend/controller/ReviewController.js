import reviewModel from "../model/ReviewModel.js";
import createNotification from "../utils/createNotification.js";

// Create review

export const submitReview = async (req, res) => {
  try {
    const { fullName, organisation, serviceUsed, rating, review } = req.body;

    const newReview = await reviewModel.create({
      fullName,
      organisation,
      serviceUsed,
      rating,
      review,
      status: "pending",
    });

    await createNotification({
      title: "New Customer Review",
      message: `${fullName} submitted a new review.`,
      type: "review",
      entityId: newReview._id,
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully and is awaiting approval.",
      data: newReview,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Please provide valid review information.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "An error occurred while submitting your review.",
    });
  }
};

// get all reviews

export const getApprovedReviews = async (req, res) => {
  try {
    const allReviews = await reviewModel
      .find({ status: "approved" })
      .select("fullName organisation serviceUsed rating review createdAt")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      count: allReviews.length,
      data: allReviews,
    });
  } catch (error) {
    console.error("Error fetching approved reviews:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve reviews.",
    });
  }
};
