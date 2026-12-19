import jwt from "jsonwebtoken";
import Admin from "../model/AdminModel.js";

const protectAdmin = async (req, res, next) => {
  try {
    // 1. Get the authorization header
    const authHeader = req.headers.authorization;

    // 2. Check if token exists and uses Bearer authentication
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please log in.",
      });
    }

    // 3. Extract the token
    const token = authHeader.split(" ")[1];

    // 4. Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // 5. Attach admin information to the request
    req.admin = decoded;

    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Administrator account not found. Please log in again.",
      });
    }

    if (decoded.tokenVersion !== admin.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: "Your session is no longer valid. Please log in again.",
      });
    }

    // Attach admin details to the request
    req.admin = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      profileImage: admin.profileImage || "",
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please log in again.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid authentication token.",
    });
  }
};

export default protectAdmin;
