import { useState } from "react"
import { Route, Routes, useLocation } from "react-router-dom"
import { Menu, Coins } from "lucide-react"
import Sidebar from "./components/Sidebar"
import ChatBox from "./components/ChatBox"
import Credits from "./pages/Credits"
import Community from "./pages/Community"
import Loading from "./pages/Loading"
import Login from "./pages/Login"
import { useAppContext } from "./context/useAppContext"
import './workspace.css'

export default function App() {
  const { user, selectedChats, navigate } = useAppContext()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { pathname } = useLocation()
  if (pathname === '/loading') return <Loading/>
  if (!user) return <Login/>
  const title = pathname === '/credits' ? 'Credits' : pathname === '/community' ? 'Community images'
    : selectedChats?.renamed ? selectedChats.name : selectedChats?.messages[0]?.content || 'New chat'

  return <div className="workspace" onKeyDown={e => {if (e.key === 'Escape') setIsMenuOpen(false)}}>
    <Sidebar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
    <main>
      <header>
        <button aria-label="Open menu" className="md:hidden" onClick={() => setIsMenuOpen(true)}><Menu size={22}/></button>
        <span className="truncate">{title}</span>
        <button className="balance" onClick={() => navigate('/credits')}><Coins size={16}/>{user.credits} credits</button>
      </header>
      <Routes>
        <Route path="/" element={<ChatBox />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/community" element={<Community />} />
      </Routes>
    </main>
  </div>
}
