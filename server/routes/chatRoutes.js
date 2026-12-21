import express from "express";
import { protect } from '../middleware/auth.js';
import { createChat, getChats, deleteChat, renameChat } from '../controllers/chatController.js';


const chatRoutes = express.Router();

chatRoutes.post('/create', protect, createChat)
chatRoutes.get('/get', protect, getChats)
chatRoutes.patch('/rename', protect, renameChat)
chatRoutes.post('/delete', protect, deleteChat)

export default chatRoutes;
