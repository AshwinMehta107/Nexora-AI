import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom";
import AppContext from './appContext'
import { readReply } from './readReply'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

const request = async (path, { token = localStorage.getItem('token'), onDelta, ...options } = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  })
  const data = await readReply(response, onDelta)
  if (!response.ok || !data.success) throw new Error(data.message || 'Request failed')
  return data
}

export const AppContextProvider = ({ children }) => {

    const navigate = useNavigate();

    const [user , setUser] = useState(null);
    const [chats , setChats] = useState([]);
    const [selectedChats , setSelectedChats] = useState(null);
    const [theme , setTheme] = useState(() => localStorage.getItem('theme') || "light");


    const fetchUserChats = useCallback(async (token = localStorage.getItem('token')) => {
        if (!token) return []
        const data = await request('/api/chat/get', { token })
        if (localStorage.getItem('token') !== token) return []
        setChats(data.chats)
        setSelectedChats((current) => data.chats.find((chat) => chat._id === current?._id) || data.chats[0] || null)
        return data.chats
    }, [])

    const refreshUser = useCallback(async () => {
        const token = localStorage.getItem('token')
        if (!token) return null
        try {
            const data = await request('/api/user/data', { token })
            if (localStorage.getItem('token') !== token) return null
            setUser(data.user)
            await fetchUserChats(token)
            return data.user
        } catch {
            if (localStorage.getItem('token') !== token) return null
            localStorage.removeItem('token')
            setUser(null)
            setChats([])
            setSelectedChats(null)
            return null
        }
    }, [fetchUserChats])

    const createChat = useCallback(async () => {
        const data = await request('/api/chat/create', { method: 'POST', token: localStorage.getItem('token') })
        await fetchUserChats()
        return data.chat
    }, [fetchUserChats])

    const renameChat = useCallback(async (chatId, name) => {
        const data = await request('/api/chat/rename', {
            method: 'PATCH', body: JSON.stringify({ chatId, name }),
        })
        const update = (chat) => chat?._id === chatId ? { ...chat, ...data.chat } : chat
        setChats((current) => current.map(update))
        setSelectedChats(update)
    }, [])

    const deleteChat = useCallback(async (chatId) => {
        await request('/api/chat/delete', { method: 'POST', token: localStorage.getItem('token'), body: JSON.stringify({ chatId }) })
        setChats((current) => current.filter((chat) => chat._id !== chatId))
        setSelectedChats((current) => current?._id === chatId ? null : current)
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem('token')
        setUser(null)
        setChats([])
        setSelectedChats(null)
        navigate('/', { replace: true })
    }, [navigate])

    useEffect(() => {
        if(theme === 'dark' ){
            document.documentElement.classList.add('dark');
        }else{
             document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme)
    },[theme])


    // Restoring a persisted login necessarily updates state after the initial render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { void refreshUser() }, [refreshUser])

    
    const value = {navigate,
    user,
    setUser,
    chats,
    setChats,
    selectedChats,
    setSelectedChats,
    theme,
    setTheme, request, API_URL, refreshUser, fetchUserChats, createChat, renameChat, deleteChat, logout};

    return (
        <AppContext.Provider value = {value}>
            {children}
        </AppContext.Provider>
    )
}


