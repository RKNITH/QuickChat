
import jwt from "jsonwebtoken";

const auth = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Check header exists
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Unauthorized: No token provided" });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Attach user id to request
        req.userId = decoded.userId;

        next(); // Continue to controller

    } catch (error) {
        return res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
    }
};

export default auth;









// import User from "../models/user.model.js";
// import jwt from 'jsonwebtoken'


// //  middleware to protect routes
// export const protectRoute = async (req, res, next) => {
//     try {

//         const token = req.headers.token;
//         const decoded = jwt.verify(token, process.env.JWT_SECRET)

//         const user = await User.findById(decode.userId).select('-password');

//         if (!user) {
//             return res.json({ success: false, message: 'user not found' })
//         }

//         req.user = user;
//         next()

//     } catch (error) {
//         res.josn({ success: false, message: 'User not found' })
//         console.log(error.message);


//     }
// }












