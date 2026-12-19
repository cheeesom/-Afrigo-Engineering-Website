import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, "Client Name is Required"],
    trim: true,
    minLength: [2, "Name Cannot be Below 2 Characters"],
    maxLength: [100, "Name Cannot Exceed 100 Characters"],
  },

  organisation: {
  type: String,
  trim: true,
  maxlength: [150, "Organisation cannot exceed 150 characters"],
  default: "",
},

serviceUsed: {
  type: String,
  required: [true, "Please select the service received"],
  enum: [
    "Solar Installation",
    "CCTV Installation",
    "Fire Alarm Installation",
    "Intercom Installation",
    "Speaker Installation",
    "Electrical Installation",
    "POP Installation",
    "Site Management and Supervision",
    "Others"
  ],
},

rating: {
  type: Number,
  required: [true, "Please provide a rating"],
  min: [1, "Rating must be at least 1"],
  max: [5, "Rating cannot exceed 5"],
  validate: {
    validator: Number.isInteger,
    message: "Rating must be a whole number between 1 and 5",
  },
},

review: {
  type: String,
  required: [true, "Please write your review"],
  trim: true,
  minlength: [10, "Review must contain at least 10 characters"],
  maxlength: [2000, "Review cannot exceed 2000 characters"],
},

status: {
  type: String,
  enum: ["pending", "approved", "rejected"],
  default: "pending",
  required: true,
},
},
{
timestamps: true,
}
);

const reviewModel = mongoose.model("Review", reviewSchema);

export default reviewModel;

