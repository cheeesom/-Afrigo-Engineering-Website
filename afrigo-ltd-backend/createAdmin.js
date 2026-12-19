import dotenv from "dotenv";
import dns from "dns";
import mongoose from "mongoose";
import connectDB from "./configuration/database.js";
import Admin from "./model/AdminModel.js";

dotenv.config();

//dns fix for mongodb atlas issues
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Connect to the database
connectDB();

const createAdmin = async () => {
  try {
    await connectDB();

    const existingAdmin = await Admin.findOne({
      email: process.env.ADMIN_EMAIL,
    });

    if (existingAdmin) {
      console.log("An admin account already exists.");
      return;
    }

    const admin = await Admin.create({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });

    console.log(`Admin account created successfully: ${admin.email}`);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await mongoose.connection.close();
  }
};

createAdmin();
