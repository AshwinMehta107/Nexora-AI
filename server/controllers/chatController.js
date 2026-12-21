import Chat from "../models/Chat.js"
import { isObjectIdOrHexString } from "mongoose"

export const renameChat = async (req, res) => {
    const { chatId, name } = req.body ?? {}
    const title = typeof name === 'string' ? name.trim() : ''
    if (typeof chatId !== 'string' || !isObjectIdOrHexString(chatId)) {
        return res.status(400).json({ success: false, message: 'Invalid chat ID.' })
    }
    if (!title || title.length > 100) {
        return res.status(400).json({ success: false, message: 'Enter a chat name between 1 and 100 characters.' })
    }
    const chat = await Chat.findOneAndUpdate(
        { _id: chatId, userId: req.user._id },
        { $set: { name: title, renamed: true } },
        { returnDocument: 'after', timestamps: false }
    ).select('name renamed')
    if (!chat) return res.status(404).json({ success: false, message: 'Chat not found.' })
    res.json({ success: true, chat })
}

//API Controller for creating a new chat
export const createChat = async (req,res) => {
    try {
        const userId = req.user._id

        const chatData = {
            userId,
            messages:[],
            name:"New Chat",
            userName:req.user.name
        }

        const chat = await Chat.create(chatData)
        res.status(201).json({success:true, chat})
    }catch(error){
        res.json({ success: false, message:error.message});
    }
}

//API controller for getting all chats 

export const getChats = async (req,res) => {
    try {
        const userId = req.user._id
        const chats = await Chat.find({userId}).sort({updatedAt: -1})
       
        res.json({success:true, chats})
    }catch(error){
        res.json({ success: false, message:error.message});
    }
}

//API controller for deleting a chat

export const deleteChat = async (req,res) => {
    try {
        const userId = req.user._id
        const {chatId}  = req.body

        const result = await Chat.deleteOne({_id: chatId , userId})
        if (!result.deletedCount) return res.status(404).json({ success: false, message: 'Chat not found' })
       
        res.json({success: true,message: "chats Deleted"})
    }catch(error){
        res.json({ success: false, message:error.message});
    }
}
