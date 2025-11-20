import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,

        },

        password: {
            type: String,
            required: true,
            minlength: 6,
            select: false,
        },

        bio: {
            type: String,
            default: "Hi, I am using chit chat",
            maxlength: 200,
        },

        profilePic: {
            type: String,
            default: "",
        },
    },

    { timestamps: true }
);



const User = mongoose.model("User", userSchema);
export default User;
