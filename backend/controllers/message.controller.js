import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import { v2 as cloudinary } from "cloudinary";
import { io, userSocketMap } from '../server.js'

/* =======================================================
   GET ALL USERS (EXCEPT LOGGED-IN) + UNSEEN COUNT
========================================================== */
export const getUsersForSidebar = async (req, res) => {
    try {
        const userId = req.userId;

        const filteredUsers = await User.find({ _id: { $ne: userId } })
            .select("-password");

        const unseenMessages = {};

        const promises = filteredUsers.map(async (user) => {
            const messages = await Message.find({
                senderId: user._id,
                receiverId: userId,
                seen: false
            });

            if (messages.length > 0) {
                unseenMessages[user._id] = messages.length;
            }
        });

        await Promise.all(promises);

        res.json({
            success: true,
            users: filteredUsers,
            unseenMessages,
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


/* =======================================================
   GET ALL MESSAGES BETWEEN TWO USERS
========================================================== */
export const getMessages = async (req, res) => {
    try {
        const selectedUserId = req.params.id;
        const myId = req.userId;

        const messages = await Message.find({
            $or: [
                { senderId: myId, receiverId: selectedUserId },
                { senderId: selectedUserId, receiverId: myId }
            ]
        }).sort({ createdAt: 1 });

        // Mark all messages sent *to me* as seen
        await Message.updateMany(
            { senderId: selectedUserId, receiverId: myId },
            { $set: { seen: true } }
        );

        res.json({ success: true, messages });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


/* =======================================================
   MARK MESSAGE AS SEEN
========================================================== */
export const markMessageAsSeen = async (req, res) => {
    try {
        await Message.findByIdAndUpdate(req.params.id, {
            $set: { seen: true }
        });

        res.json({ success: true });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


/* =======================================================
      SEND MESSAGE (TEXT + IMAGE)
========================================================== */
export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;
        const receiverId = req.params.id;
        const senderId = req.userId;

        if (!text && !image) {
            return res.json({
                success: false,
                message: "Message text or image is required"
            });
        }

        let imageUrl = null;

        // If an image is sent → upload to Cloudinary
        if (image) {
            const uploaded = await cloudinary.uploader.upload(image, {
                folder: "chat_images"
            });

            imageUrl = uploaded.secure_url;
        }

        // Create new message
        const newMessage = await Message.create({
            senderId,
            receiverId,
            text,
            image: imageUrl
        });

        //  emit the new message to the receiver's socket
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('newMessage', newMessage)
        }

        res.json({
            success: true,
            message: newMessage
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};
