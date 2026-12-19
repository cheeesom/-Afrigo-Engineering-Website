import transporter from "../configuration/email.js";
import cloudinary from "../configuration/cloudinary.js";
import Admin from "../model/AdminModel.js";
import Review from "../model/ReviewModel.js";
import createNotification from "../utils/createNotification.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

export const adminLogin = async (req, res) => {
  try {
    // 1. Get login details from request body
    const { email, password } = req.body;

    // 2. Check if email and password were provided
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email and password.",
      });
    }

    // 3. Find admin by email and explicitly include password hash
    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    // 4. Check if admin exists
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // 5. Compare entered password with stored hash
    const isPasswordCorrect = await admin.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // 6. Generate JWT token
    const token = jwt.sign(
      {
        id: admin._id,
        tokenVersion: admin.tokenVersion,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" },
    );

    // 7. Send successful response
    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    // console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "An error occurred during login.",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email address.",
      });
    }

    // Find admin using the supplied email
    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
    });

    // Don't reveal whether an admin account exists
    if (!admin) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists with that email, a password reset link will be sent.",
      });
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash the token before saving it
    admin.passwordResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires in 15 minutes
    admin.passwordResetExpires = Date.now() + 15 * 60 * 1000;

    await admin.save();

    // Create password reset link

    const resetUrl = `${process.env.FRONTEND_URL}/admin/adminPages/resetPassword.html?token=${resetToken}`;

    console.log("Generated reset URL:", resetUrl);
    try {
      await transporter.sendMail({
        to: admin.email,
        subject: "AFRIGO Password Reset",
        html: `
<h2>Password Reset Request</h2>
<p>Hello ${admin.name},</p>
<p>We received a request to reset your AFRIGO administrator password.</p>
<p>Click the link below to reset your password:</p>
<a href="${resetUrl}">Reset Password</a>
<p>This link expires in 15 minutes.</p>
<p>If you did not request this, please ignore this email.</p>
`,
        text: `Reset your AFRIGO password using this link: ${resetUrl}. This link expires in 15 minutes.`,
      });
    } catch (emailError) {
      // Clear the token if email delivery fails
      admin.passwordResetToken = undefined;
      admin.passwordResetExpires = undefined;
      await admin.save();

      console.error("Password reset email error:", emailError.message);
    }

    return res.status(200).json({
      success: true,
      message:
        "If an account exists with that email, a password reset link will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your password reset request.",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword, confirmPassword } = req.body;

    // Check that both passwords are provided
    if (!newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide and confirm your new password.",
      });
    }

    // Check password length
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    // Confirm passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    // Hash the token received from the reset link
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find admin with a matching, unexpired reset token
    const admin = await Admin.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select("+passwordResetToken +passwordResetExpires");

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or has expired.",
      });
    }

    // Update password
    admin.password = newPassword;

    // Clear reset token fields
    admin.passwordResetToken = undefined;
    admin.passwordResetExpires = undefined;

    // Invalidate existing login sessions
    admin.tokenVersion += 1;

    await admin.save();

    await createNotification({
      title: "Password Changed",
      message: "The administrator password was successfully changed.",
      type: "admin",
    });

    return res.status(200).json({
      success: true,
      message: "Password reset successful. Please log in again.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Check that all fields are provided
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide all password fields.",
      });
    }

    // Check password length
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters.",
      });
    }

    // Confirm new password
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match.",
      });
    }

    // Prevent reusing the current password
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message:
          "Your new password must be different from your current password.",
      });
    }

    // Find the authenticated administrator
    const admin = await Admin.findById(req.admin.id).select("+password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Administrator account not found.",
      });
    }

    // Verify current password
    const isPasswordCorrect = await admin.comparePassword(currentPassword);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    // Update password
    admin.password = newPassword;

    // Invalidate previously issued JWTs
    admin.tokenVersion += 1;

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "An error occurred while changing your password.",
    });
  }
};

// admin reviewing system
export const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 }).lean();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get all reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve reviews.",
    });
  }
};

export const getPendingReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ status: "pending" })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get pending reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve pending reviews.",
    });
  }
};

export const approveReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true, runValidators: true },
    );

    if (!review) {
      await createNotification({
        title: "Review Approved",
        message: `You approved the review submitted by ${review.fullName}.`,
        type: "review",
        entityId: review._id,
      });

      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review approved successfully.",
      review,
    });
  } catch (error) {
    console.error("Approve review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve review.",
    });
  }
};

export const rejectReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true, runValidators: true },
    );

    if (!review) {
      await createNotification({
        title: "Review Rejected",
        message: `You rejected the review submitted by ${review.fullName}.`,
        type: "review",
        entityId: review._id,
      });

      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review rejected successfully.",
      review,
    });
  } catch (error) {
    console.error("Reject review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject review.",
    });
  }
};

// GET ADMIN PROFILE
export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select(
      "name email profileImage",
    );

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      admin,
    });
  } catch (error) {
    console.error("Get admin profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin profile",
    });
  }
};

// UPDATE ADMIN PROFILE PHOTO
export const updateAdminProfile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile image",
      });
    }

    const admin = await Admin.findById(req.admin.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    // Upload image to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "afrigo-admin-profiles",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        },
      );

      stream.end(req.file.buffer);
    });

    // Save Cloudinary URL in MongoDB
    admin.profileImage = uploadResult.secure_url;

    await admin.save();

    await createNotification({
      title: "Profile Photo Updated",
      message: "The administrator profile photo was changed.",
      type: "admin",
    });

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        profileImage: admin.profileImage,
      },
    });
  } catch (error) {
    console.error("Update admin profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile photo",
    });
  }
};
