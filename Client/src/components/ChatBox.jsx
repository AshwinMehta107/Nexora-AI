import { useState, useRef, useEffect, useMemo } from "react"
import { ArrowUp, Code2, Lightbulb, Image, PenLine, MessageSquare, LoaderCircle } from 'lucide-react'
import { useAppContext } from "../context/useAppContext"
import Message from "./Message"
import { Mark } from "./Brand"

const ChatBox = () => {

  const containerRef = useRef(null)

  const input = useRef(null)
  const { user, createChat, selectedChats, setSelectedChats, setChats, request, setUser, refreshUser } = useAppContext()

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
    let target = selectedChats
    setPrompt('')
    try {
      target ??= await createChat()
      const optimisticChat = { ...target, messages: [...target.messages, userMessage] }
      setSelectedChats(optimisticChat)
      setChats((current) => current.map((item) => item._id === target._id ? optimisticChat : item))
      const data = await request(`/api/message/${mode}`, {
        method: 'POST', body: JSON.stringify({ chatId: target._id, prompt: content, isPublished, stream: mode === 'text' }),
        onDelta: (delta) => setPartial((previous) => ({
          chatId: target._id, role: 'assistant', timestamp: previous?.timestamp ?? Date.now(),
          content: (previous?.content ?? '') + delta,
        })),
      })
      const updatedAt = new Date().toISOString()
      const addReply = (chat) => chat?._id === target._id
        ? { ...chat, messages: [...optimisticChat.messages, data.reply], updatedAt } : chat
      setSelectedChats(addReply)
      setChats((current) => current.map(addReply))
      if (data.credits != null) {
        setUser((user) => user && user._id === target.userId
          ? { ...user, credits: data.credits } : user)
      } else {
        await refreshUser()
      }
    } catch (error) {
      setPrompt((draft) => draft || content)
      if (target) {
        const rollback = (chat) => chat?._id === target._id
          ? { ...chat, messages: target.messages } : chat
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


  const empty = !messages.length
  const suggestions = [
    [PenLine, 'Write', 'Help me write '],
    [Code2, 'Code', 'Write code for '],
    [Lightbulb, 'Brainstorm', 'Suggest creative ideas for '],
    [Image, 'Create image', ''],
  ]

  return <section className={empty ? 'conversation empty' : 'conversation'}>
    {empty ? <div className="welcome">
      <Mark />
      <h1>Hello, <span>{user.name?.split(' ')[0]}</span></h1>
      <p>What can I help you with today?</p>
    </div> : <div ref={containerRef} className="thread">
      <div>
        {messages.map((message,index) => <Message key={index} message={message}/>)}
        {partial && partial.chatId === selectedChats?._id && <Message message={partial} />}
        {loading && !partial && <div className="thinking" role="status"><LoaderCircle size={17} className="animate-spin"/>Generating…</div>}
      </div>
    </div>}
    <form className="composer" onSubmit={onSubmit}>
      <textarea aria-label="Prompt" ref={input} rows={2} placeholder={mode === 'text' ? 'Ask Nexora anything…' : 'Describe the image you want…'}
        value={prompt} onChange={e => setPrompt(e.target.value)}
        onKeyDown={e => {
          if(e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !window.matchMedia('(pointer: coarse)').matches) {
            e.preventDefault()
            e.currentTarget.form.requestSubmit()
          }
        }}/>
      {mode === 'image' && <label className="flex gap-2 mb-3 text-xs"><input type="checkbox" checked={isPublished} onChange={e => setIsPublished(e.target.checked)}/>Publish to community</label>}
      <div className="tools">
        <button type="button" aria-pressed={mode==='text'} onClick={()=>setMode('text')}><MessageSquare/>Text</button>
        <button type="button" aria-pressed={mode==='image'} onClick={()=>setMode('image')}><Image/>Image</button>
        <small>{mode==='text'?'1 credit':'2 credits'}</small>
        <button className="send" aria-label="Send message" disabled={loading || !prompt.trim()}>{loading?<LoaderCircle className="animate-spin"/>:<ArrowUp/>}</button>
      </div>
    </form>
    {empty && <div className="suggestions">
      {suggestions.map(([Icon,label,value]) => <button key={label} onClick={() => {
        setMode(value ? 'text':'image')
        setPrompt(value)
        input.current.focus()
      }}><Icon size={16}/>{label}</button>)}
    </div>}
    <footer>Nexora AI can make mistakes. Check important information.</footer>
  </section>
}
export default ChatBox
