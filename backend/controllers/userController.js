import { generateToken } from "../lib/utils.js";
import User from "../models/user.js";
import cloudnary from "../lib/cloudnary.js";
import bcrypt from "bcryptjs";

export const signup = async (req, res) => {
  try {
    const { fullName, email, password, bio } = req.body;
    if (!fullName || !email || !password || !bio) {
      return res.json({
        success: false,
        message: "Missing Details",
      });
    }
    const user = await User.findOne({
      email,
    });
    if (user) {
      return res.json({
        success: false,
        message: "Account already exists",
      });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
      bio,
    });
    const token = generateToken(newUser._id);
    await newUser.save();
    return res.json({
      success: true,
      message: "Account created successfully",
      userData: newUser,
      token,
    });
  } catch (error) {
    console.log(error);
    return res.json({
      success: false,
      message: "server error",
      error,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.json({
        success: false,
        message: "Invalid credentials",
      });
    }
    const token = generateToken(user._id);
    return res.json({
      success: true,
      userData: user,
      token,
      message: "Login successfull",
    });
  } catch (error) {
    console.log(error);
    return res.json({
      success: false,
      message: "server error",
    });
  }
};

export const checkAuth = (req, res) => {
  res.json({ success: true, user: req.user });
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { profilePic, bio, fullName } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }
    if (profilePic) {
      const upload = await cloudnary.uploader.upload(profilePic);
      user.profilePic = upload.secure_url;
    }
    if (bio) user.bio = bio;
    if (fullName) user.fullName = fullName;

    await user.save();
    return res.json({
      success: true,
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    console.log(error);
    return res.json({
      success: false,
      message: error.message,
    });
  }
};
