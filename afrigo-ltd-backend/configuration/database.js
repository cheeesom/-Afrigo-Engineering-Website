import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.LIVE_URL);
    console.log("MongoDB Connected");
  } catch (error) {
    console.log("Database connection failed", error);
  }
};

export default connectDB;
