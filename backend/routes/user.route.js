import express from 'express'
import { getProfile, login, signup, updateProfile } from '../controllers/user.controller.js'
import auth from '../middleware/auth.js'

const userRouter = express.Router()

userRouter.post('/signup', signup)
userRouter.post('/login', login)
userRouter.put('/update-profile', auth, updateProfile)
userRouter.get('/check', auth, getProfile)






export default userRouter