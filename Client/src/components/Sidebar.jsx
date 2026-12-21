import { useState } from "react";
import { useAppContext } from "../context/useAppContext";
import { assets } from "../assets/assets";
import Brand from "./Brand";

function ChatRow({ chat, onOpen }) {
  const { renameChat, deleteChat } = useAppContext()
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const title = chat.renamed || chat.name !== 'New Chat'
    ? chat.name : chat.messages[0]?.content.slice(0, 32) || chat.name

  async function save(event) {
    event.preventDefault()
    if (saving || !draft.trim()) return
    setSaving(true)
    try {
      await renameChat(chat._id, draft.trim())
      setDraft(null)
    } catch (err) {
      setError(err.message || 'Unable to rename chat.')
    } finally {
      setSaving(false)
    }
  }

  if (draft !== null) return (
    <form onSubmit={save} className="rounded-md border border-purple-500 p-2">
      <input autoFocus aria-label="Chat name" maxLength={100} disabled={saving}
        className="w-full rounded border border-gray-400 p-1 text-sm outline-purple-500"
        value={draft} onFocus={(event) => event.target.select()}
        onChange={(event) => { setDraft(event.target.value); setError('') }}
        onKeyDown={(event) => { if (event.key === 'Escape') setDraft(null) }} />
      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
      <div className="mt-2 flex justify-end gap-3 text-sm">
        <button type="button" disabled={saving} onClick={() => setDraft(null)} className="cursor-pointer">Cancel</button>
        <button disabled={saving || !draft.trim()} className="rounded bg-purple-700 px-3 py-1 text-white cursor-pointer disabled:opacity-50">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  )

  return (
    <div className="flex items-center rounded-md border border-gray-300 dark:border-[#80609F]/15 dark:bg-[#57317C]/10 px-2">
      <button type="button" onClick={onOpen} title={title} className="min-w-0 flex-1 cursor-pointer p-2 text-left">
        <span className="block truncate">{title}</span>
        <span className="block text-xs text-gray-500 dark:text-[#B1A6C0]">
          {new Date(chat.updatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
        </span>
      </button>
      <button type="button" title="Rename chat" aria-label={`Rename ${title}`}
        className="cursor-pointer rounded p-2 hover:bg-purple-500/15"
        onClick={() => { setError(''); setDraft(title) }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l4 4M3 21l5-1L21 7a2.83 2.83 0 0 0-4-4L4 16z" />
        </svg>
      </button>
      <button type="button" title="Delete chat" aria-label={`Delete ${title}`}
        onClick={() => void deleteChat(chat._id)} className="cursor-pointer rounded p-2 hover:bg-red-500/15">
        <img src={assets.bin_icon} className="w-4 not-dark:invert" alt="" />
      </button>
    </div>
  )
}

const Sidebar = ({ isMenuOpen, setIsMenuOpen }) => {

  const { chats, setSelectedChats, theme, setTheme, user, navigate, createChat, logout } = useAppContext()

  const [search, setSearch] = useState('')



  return (
    <div className={`flex flex-col h-screen w-72 shrink-0 p-5 dark:bg-gradient-to-b from-[#242124]/30 to-[#000000]/30 border-[#80609F]/30 backdrop-blur-3xl transition-all duration-500 max-md:absolute left-0 z-1 ${!isMenuOpen && 'max-md:-translate-x-full' }`}>


    {/* Logo */}
      <Brand />



      {/* New Chat Button  */}
      <button
        onClick={async () => {
          try {
            const newChat = await createChat()
            setSelectedChats(newChat)
          } catch (error) {
            alert(error.message || 'Unable to create chat.')
          }
          navigate('/')
          setIsMenuOpen(false)
        }}
        className="flex justify-center items-center w-full py-2 mt-10 text-white bg-gradient-to-r from-[#A456F7] to-[#3D1F6] text-sm rounded-md cursor-pointer">

        <span className="mr-2 text-xl ">
          +
        </span> New Chat
      </button>



      {/* Search conversation */}


      <div className="flex items-center gap-2 p-3 mt-4 border border-gray-400 dark:border-white/20 rounded-md">



      <img src={assets.search_icon} className="w-4 not-dark:invert" alt="" />



        <input onChange = {(e) =>setSearch(e.target.value)} value = {search} type="text" placeholder = "search conversation" className="text-xs placeholder:text-gray-400 outline-none bg-transparent"/>



      </div>


      {/* Recent chats */}


      { chats.length > 0  && <p className="mt-4 text-sm">Recent Chats </p>}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {
          chats.filter((chat) => {
            const searchableText = [chat.name, ...chat.messages.map((message) => message.content)]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
            return searchableText.includes(search.toLowerCase())
          }).map((chat) => (
            <ChatRow key={chat._id} chat={chat} onOpen={() => {
              navigate('/')
              setSelectedChats(chat)
              setIsMenuOpen(false)
            }} />
          ))
        }
      </div>


      {/* Community Images */}
    <div  onClick = {() => {navigate('/community'); setIsMenuOpen(false) } } className="flex items-center gap-2 p-3 mt-4 border border-gray-300 dark:border-white/15 rounded-md cursor-pointer hover:scale-103 transition-all">



      <img src= {assets.gallery_icon} className ="w-4.5 not-dark:invert" alt="" />
      <div className="flex flex-col text-sm">
        <p>Community Images </p>
      </div>
    </div>



      {/* Credit Purchase Option */}
    <div onClick = {() => {navigate('/credits'); setIsMenuOpen(false)} } className="flex items-center gap-2 p-3 mt-4 border border-gray-300 dark:border-white/15 rounded-md cursor-pointer hover:scale-103 transition-all">


      <img src= {assets.diamond_icon} className ="w-4.5 not-dark:invert" alt="" />
      <div className="flex flex-col text-sm">
        <p>Credits :{user?.credits}</p>
        <p className="text-xs text-gray-400">Purchase credits to use Nexora AI</p>
      </div>
    </div>



    {/* Dark Mode Toggle  */}


    <div className="flex items-center justify-between gap-2 p-3 mt-4 border border-gray-300 dark:border-white/15 rounded-md" >


      <div className="flex flex-col text-sm">
        <img src={assets.theme_icon}className="w-4 not-dark:invert"  alt="" />
        <p>Dark Mode </p>
      </div>


      <label className="relative inline-flex cursor-pointer">

        <input onChange = {() =>setTheme(theme === 'dark'? 'light': 'dark')}
        type="checkbox"
        className="sr-only peer" checked = {theme === 'dark'}/>
        <div className="w-9 h-5 bg-gray-400 rounded-full peer-checked:bg-purple-600 transition-all">

        </div>
        <span className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transfer peer-checked:translate-x-4">

        </span>
      </label>
    </div>

    {/* User Account */}

   <div className="flex items-center gap-3 p-3 mt-4 border border-gray-300 dark:border-white/15 rounded-md">
        <img src={assets.user_icon} className="w-7 rounded" alt="" />
      <p className="flex-1 text-sm dark:text-primary truncate ">{user ? user.name : 'Login your account'} </p>

      {user && <button type="button" onClick={() => { setIsMenuOpen(false); logout() }}
        className="flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium cursor-pointer hover:bg-purple-100 dark:hover:bg-white/10">
        <img src={assets.logout_icon} className="h-5 not-dark:invert" alt="" />
        Log out
      </button>}
      </div>


      <img onClick = {() => setIsMenuOpen(false)}  src= {assets.close_icon}  className = "absolute top-3 right-3 w-5 h-5 cursor-pointer md:hidden not-dark:invert"  alt="" />

    </div>
  
  
   
  )
}


export default Sidebar




