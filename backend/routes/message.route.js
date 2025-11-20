import express from 'express'
import auth from '../middleware/auth.js'
import {
    getMessages,
    getUsersForSidebar,
    markMessageAsSeen,
    sendMessage
} from '../controllers/message.controller.js'

const messageRouter = express.Router()


messageRouter.get('/users', auth, getUsersForSidebar)
messageRouter.get('/mark/:id', auth, markMessageAsSeen)
messageRouter.post('/send/:id', auth, sendMessage)

// dynamic route must be at bottom
messageRouter.get('/:id', auth, getMessages)

export default messageRouter
