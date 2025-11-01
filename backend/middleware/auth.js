import User from "../models/user.js";
import jwt from "jsonwebtoken";

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.SECRATE_KEY);
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.json({
        success: false,
        message: "user not found",
      });
    }
    req.user = user;
    next();
  } catch (error) {
    console.log(error);
    return res.json({
      success: false,
      message: "Not authorized",
    });
  }
};
