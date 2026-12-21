import { useState, useRef, useEffect, useMemo } from "react"
import {assets} from "../assets/assets"
import { useAppContext } from "../context/useAppContext"
import Message from "./Message"
import Brand from "./Brand"

const ChatBox = () => {

  const containerRef = useRef(null)

  const { selectedChats, setSelectedChats, setChats, request, setUser, refreshUser } = useAppContext()

  const [loading, setLoading] = useState(false)
  const [partial, setPartial] = useState(null)

  const [prompt ,setPrompt] = useState('')
  const [mode ,setMode] = useState('text')
  const [isPublished , setIsPublished] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()

    const content = prompt.trim()
    if (!content || loading) return
    const userMessage = {
      role: 'user',
      content,
      isImage: false,
      timestamp: Date.now(),
    }
    setLoading(true)
    const optimisticChat = selectedChats && { ...selectedChats, messages: [...selectedChats.messages, userMessage] }
    if (optimisticChat) {
      setSelectedChats(optimisticChat)
      setChats((current) => current.map((chat) => chat._id === optimisticChat._id ? optimisticChat : chat))
    }
    setPrompt('')
    try {
      if (!selectedChats) throw new Error('Create a new chat before sending a message.')
      const data = await request(`/api/message/${mode}`, {
        method: 'POST', body: JSON.stringify({ chatId: selectedChats._id, prompt: content, isPublished, stream: mode === 'text' }),
        onDelta: (delta) => setPartial((previous) => ({
          chatId: selectedChats._id, role: 'assistant', timestamp: previous?.timestamp ?? Date.now(),
          content: (previous?.content ?? '') + delta,
        })),
      })
      const updatedAt = new Date().toISOString()
      const addReply = (chat) => chat?._id === selectedChats._id
        ? { ...chat, messages: [...optimisticChat.messages, data.reply], updatedAt } : chat
      setSelectedChats(addReply)
      setChats((current) => current.map(addReply))
      if (data.credits != null) {
        setUser((user) => user && user._id === selectedChats.userId
          ? { ...user, credits: data.credits } : user)
      } else {
        await refreshUser()
      }
    } catch (error) {
      setPrompt((draft) => draft || content)
      if (selectedChats) {
        const rollback = (chat) => chat?._id === selectedChats._id
          ? { ...chat, messages: selectedChats.messages } : chat
        setSelectedChats(rollback)
        setChats((current) => current.map(rollback))
      }
      alert(error.message || 'Unable to send message.')
    } finally {
      setPartial(null)
      setLoading(false)
    }
  }
  const messages = useMemo(() => selectedChats?.messages ?? [], [selectedChats])



  useEffect(() => {
    if(containerRef.current){
     containerRef.current.scrollTo({
      top:containerRef.current.scrollHeight, behavior: partial ? "instant" : "smooth",
     })
    }
  },[messages, partial])

  return (
    <div className="min-w-0 flex-1 flex flex-col justify-between m-5 md:m-10 xl:mx-30 max-md:mt-14 2xl:pr-40">


    {/* Chat messages */}

    <div ref = {containerRef}  className="flex-1 mb-5 overflow-y-scroll">
    {messages.length === 0 && (
      <div className="h-full flex flex flex-col items-center justify-center gap-2 text-primary">

        <Brand large />
        <p className="mt-5 text-4xl sm:text-6xl text-center text-gray-400 dark:text-white">
          Ask me anything
        </p>
      </div>
    )}



    { messages.map((message , index) =>  <Message key ={index} message = {message}/>)}
    {partial && partial.chatId === selectedChats?._id && <Message message={partial} />}

    {/* Three Dots Loading  */}
    {
      loading && !partial && <div className="loader flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
      </div>
    }
    </div>
     {mode === 'image' && (
      <label className="inline-flex items-center gap-2 mb-3 text-sm mx-auto">
        <p className="text-xs">Publish Generated image to community</p>
        <input type="checkbox"  className="cursor-pointer"  checked = {isPublished} onChange={(e) => setIsPublished(e.target.checked)}/>
      </label>
     )}

     {/* prompt input box */}

     <form onSubmit = {onSubmit} className='bg-primary/20 dark:bg-[#583C79]/30 border border-primary dark:border-[#80609F]/30 rounded-full w-full max-w-2xl p-3 pl-4 mx-auto flex gap-4 items-center'>


    <select onChange={(e) =>setMode(e.target.value)}  value = {mode}  className="text-sm pl-3 pr-2 outline-none">


      <option className="dark:bg-purple-900"  value="text">Text</option>
      <option  className="dark:bg-purple-900" value="image">Image</option>
    </select>


    <input onChange = {(e) => setPrompt(e.target.value)} value = {prompt}  type="text" placeholder = "Type your prompt here"  className="flex-1 w-full text-sm outline-none" required/>

    <button disabled={loading || !prompt.trim()} type="submit" aria-label="Send message">
     <img src={loading ? assets.stop_icon : assets.send_icon} className="w-8 cursor-pointer" alt="" />
    </button>
     </form>

      </div>
  )
}

export default ChatBox
