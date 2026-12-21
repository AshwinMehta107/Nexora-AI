import axios from "axios"
import Chat from "../models/Chat.js"
import User from "../models/user.js"
import imageKit from "../config/imagekit.js"
import openai, { model, provider } from '../config/openai.js'

async function generateReply(prompt, onDelta, selectedModel = model) {
    const messages = [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: prompt },
    ]
    const options = { model: selectedModel, messages }
    if (selectedModel === 'nvidia/nemotron-3.5-lightning:free') {
        options.reasoning = { enabled: false }
        options.provider = { sort: 'latency' }
    }
    if (onDelta) {
        const stream = await openai.chat.completions.create({ ...options, stream: true })
        let content = ''
        let finished = false
        for await (const chunk of stream) {
            const choice = chunk.choices?.[0]
            if (chunk.error || choice?.finish_reason === 'error') throw new Error('Generation failed')
            const delta = choice?.delta?.content
            if (delta) {
                content += delta
                onDelta(delta)
            }
            if (choice?.finish_reason) finished = true
        }
        if (!finished) throw new Error('Incomplete response')
        return content.trim()
    }
    const result = await openai.chat.completions.create(options)
    if (result.error) throw Object.assign(new Error('Provider error'), { status: Number(result.error.code) })
    return result.choices?.[0]?.message?.content?.trim()
}

function replyError(error) {
    if (error.name === 'APIConnectionTimeoutError' || error.status === 504) return provider + ' timed out. Please retry.'
    if ([401, 403].includes(error.status) || (error.status === 400 && /invalid auth key|api key not valid|API_KEY_INVALID/i.test(error.message))) {
        return provider + ' denied access. Check the server API key and permissions.'
    }
    if (error.status === 402) return provider + ' requires more provider credits. Check the configured model.'
    if (error.status === 404) return provider + ' could not find an available endpoint for this model.'
    if (error.status === 429) return provider + ' request limit reached. Please try again later.'
    if (error.status === 503) return provider + ' is busy. Please try again shortly.'
    return 'Unable to get a reply from ' + provider + '. Please try again later.'
}

export const textMessageController = async (req, res, next) => {
    try {
        const userId = req.user._id
        const { chatId, prompt } = req.body
        if (!chatId || !prompt?.trim()) return res.status(400).json({ success: false, message: 'chatId and prompt are required' })
        const chat = await Chat.findOne({ userId, _id: chatId })
        if (!chat) return res.json({ success: false, message: 'Chat not found' })
        if (req.user.credits < 1) return res.json({ success: false, message: 'Not enough credits' })
        if (!openai) return res.status(503).json({ success: false, message: 'OPENROUTER_API_KEY is missing. Configure it and restart the server.' })

        const userMessage = { role: 'user', content: prompt.trim(), timestamp: Date.now(), isImage: false }
        const streaming = req.body.stream === true
        const sendDelta = (delta) => {
            if (res.destroyed) throw new Error('Client disconnected')
            if (!res.headersSent) {
                res.set('Content-Type', 'application/x-ndjson; charset=utf-8')
                res.set('Cache-Control', 'no-store, no-transform')
                res.set('X-Accel-Buffering', 'no')
            }
            res.write(JSON.stringify({ delta }) + '\n')
        }
        const finish = (data, status = 200) => {
            if (res.headersSent) return res.end(JSON.stringify(data) + '\n')
            return res.status(status).json(data)
        }
        let content
        try {
            const onDelta = streaming ? sendDelta : null
            try {
                content = await generateReply(userMessage.content, onDelta)
            } catch (error) {
                if (res.headersSent || !model.endsWith(':free') || ![404, 429, 502, 503, 504].includes(error.status)) throw error
                content = await generateReply(userMessage.content, onDelta, 'openrouter/free')
            }
        } catch (error) {
            console.warn('Text generation failed', { provider, model, status: error.status, type: error.name })
            return finish({ success: false, message: replyError(error) }, 502)
        }
        if (!content) return finish({ success: false, message: provider + ' returned an empty reply. Please try again.' }, 502)

        const reply = { role: 'assistant', content, timestamp: Date.now(), isImage: false }
        chat.messages.push(userMessage, reply)
        await chat.save()
        const account = await User.findByIdAndUpdate(userId, { $inc: { credits: -1 } }, { returnDocument: 'after' }).select('credits')
        finish({ success: true, reply, credits: account.credits })
    } catch (error) {
        if (res.headersSent) return res.end(JSON.stringify({ success: false, message: 'Unable to save reply.' }) + '\n')
        next(error)
    }
}

//Image generation Message Controller
export const imageMessageController = async (req , res ) => {
     try {
         const userId = req.user._id;

         // Check credits
         if(req.user.credits < 2){
           return res.json({success:false, message:"You don't have enough credits to use this feature" })
         }
         const { prompt, chatId, isPublished = false } = req.body
         if (!chatId || !prompt?.trim()) return res.status(400).json({ success: false, message: 'chatId and prompt are required' })

         // Find chat
         const chat = await Chat.findOne({ userId, _id: chatId })
         if (!chat) return res.json({ success: false, message: "Chat not found" })


         //Push user message
        chat.messages.push({
            role:"user",
            content:prompt,
            timestamp:Date.now(), isImage:false});

            //Encode the prompt
            const encodedPrompt = encodeURIComponent(prompt)

            // Construct Image AI generation URL
            const generateImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/chatbotAI/${Date.now()}.png?tr=w-800,h-800`;

            // Trigger generate by fetching from ImageKit

            const aiImageResponse = await axios.get(generateImageUrl,{responseType:"arraybuffer"})

            //Convert to Base64
            const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data).toString('base64')}`;



            //Upload to ImageKit Media Library
           const uploadResponse = await imagekit.upload({
            file:base64Image,
            fileName:`${Date.now()}.png`,
            folder: "quickgpt"
           })


           const reply =
           {role:'assistant',
            content: uploadResponse.url,
            timestamp: Date.now(), isImage:true,
            isPublished
        }
           chat.messages.push(reply)
           await chat.save()
           await User.updateOne({_id: userId},{$inc: {credits: -2}})
           res.json({success: true, reply })

        }catch (error){
            res.json({ success: false, message: error.message })
            }
            
     
}
