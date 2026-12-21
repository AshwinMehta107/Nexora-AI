import { useState } from "react";
import { useAppContext } from "../context/useAppContext";
import { Plus, X, Search, Images, Coins, Moon, LogOut, MessageSquare, Trash2 } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import Brand from "./Brand";

function ChatRow({ chat, onOpen, active }) {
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
    <div className={active ? "history active" : "history"}>
      <button type="button" onClick={onOpen} title={title} className="min-w-0 flex-1 cursor-pointer p-2 text-left">
        <MessageSquare size={16} /><span className="truncate">{title}</span>
        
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
        <Trash2 size={15} />
      </button>
    </div>
  )
}


export default function Sidebar({ isMenuOpen, setIsMenuOpen }) {
  const { chats, selectedChats, setSelectedChats, theme, setTheme, user, navigate, createChat, logout } = useAppContext()
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const { pathname } = useLocation()
  const close = () => setIsMenuOpen(false)
  function go(path) {
    navigate(path)
    close()
  }
  const results = chats.filter(chat => [chat.name, ...chat.messages.map(m => m.content)]
    .some(value => value?.toLowerCase().includes(search.trim().toLowerCase())))

  async function start() {
    setBusy(true)
    try {
      setSelectedChats(await createChat())
      setSearch('')
      go('/')
    } catch (err) { alert(err.message) }
    finally { setBusy(false) }
  }

  return <>
    {isMenuOpen && <button aria-label="Dismiss menu" className="fixed inset-0 z-20 bg-black/35 md:hidden" onClick={close} />}
    <aside className={isMenuOpen ? 'rail open' : 'rail'}>
      <div className="flex items-center justify-between"><Brand />
        <button className="md:hidden" aria-label="Close menu" onClick={close}><X /></button>
      </div>
      <button className="primary" onClick={start} disabled={busy}><Plus size={19}/>New chat</button>
      <label className="search"><Search size={17}/><input type="search" placeholder="Search chats" aria-label="Search chats" value={search} onChange={e => setSearch(e.target.value)} /></label>
      <h2 className="eyebrow">Recent chats</h2>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {results.map(chat => <ChatRow key={chat._id} chat={chat}
          active={pathname === '/' && selectedChats?._id === chat._id}
          onOpen={() => { setSelectedChats(chat); go('/') }} />)}
        {!results.length && <p className="muted px-2 text-sm">{search ? 'No matching chats' : 'Your chats will appear here.'}</p>}
      </div>
      <nav>
        <button className={pathname === '/community' ? 'active' : ''} onClick={() => go('/community')}><Images/>Community images</button>
        <button className={pathname === '/credits' ? 'active' : ''} onClick={() => go('/credits')}><Coins/>Credits <b>{user.credits}</b></button>
        <button role="switch" aria-checked={theme === 'dark'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><Moon/>Dark mode<i className="switch"/></button>
      </nav>
      <div className="account"><span>{user.name?.slice(0,1).toUpperCase()}</span>
        <strong className="truncate">{user.name}</strong>
        <button onClick={() => {close(); logout()}}><LogOut size={16}/>Log out</button>
      </div>
    </aside>
  </>
}
