import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import validator from "validator";
import { v2 as cloudinary } from "cloudinary";

// JWT Token Generator
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });
};

/* =======================================================
    SIGNUP
======================================================= */
export const signup = async (req, res) => {
    try {
        const { fullName, email, password, bio } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "Email already registered" });
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            fullName,
            email,
            password: hashPassword,
            bio
        });

        await newUser.save();

        const token = generateToken(newUser._id);

        res.status(201).json({
            success: true,
            message: "Account created successfully",
            token,
            user: {
                fullName: newUser.fullName,
                email: newUser.email,
                bio: newUser.bio,
                profilePic: newUser.profilePic,
            },
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/* =======================================================
    LOGIN
======================================================= */
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ message: "All fields are required" });

        const user = await User.findOne({ email }).select("+password");
        if (!user)
            return res.status(404).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch)
            return res.status(401).json({ message: "Invalid email or password" });

        const token = generateToken(user._id);

        res.status(200).json({
            message: "Login successful",
            success: true,
            token,
            user: {
                fullName: user.fullName,
                email: user.email,
                bio: user.bio,
                profilePic: user.profilePic,
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/* =======================================================
    GET USER PROFILE
======================================================= */
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");

        if (!user)
            return res.status(404).json({
                success: false,
                message: "User not found"
            });

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


/* =======================================================
    UPDATE PROFILE (name, bio, profilePic)
======================================================= */
export const updateProfile = async (req, res) => {
    try {
        const { fullName, bio, profilePic } = req.body;
        const userId = req.userId;   // FIXED 🔥

        let updateData = {};
        if (fullName) updateData.fullName = fullName;
        if (bio) updateData.bio = bio;

        // --- CLOUDINARY UPLOAD ---
        if (profilePic) {
            // Fetch existing user
            const existingUser = await User.findById(userId);

            // If user already has image, delete old from cloudinary (optional)
            if (existingUser.profilePic) {
                const publicId = existingUser.profilePic.split("/").pop().split(".")[0];
                try {
                    await cloudinary.uploader.destroy("user_profiles/" + publicId);
                } catch (err) {
                    console.log("Old image delete failed:", err.message);
                }
            }

            // Upload new image
            const uploadedImage = await cloudinary.uploader.upload(profilePic, {
                folder: "user_profiles",
            });

            updateData.profilePic = uploadedImage.secure_url;
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true }
        ).select("-password");

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
