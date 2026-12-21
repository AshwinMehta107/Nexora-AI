import { useState } from 'react'
import { useAppContext } from '../context/useAppContext'

import Brand, { Waves } from '../components/Brand'
import { ArrowRight, Eye, EyeOff, Mail, Lock, User } from 'lucide-react'

const Login = () => {
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { setUser, fetchUserChats } = useAppContext()

  const [state, setState] = useState("login");
  const register = state === 'register'
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async(e)=> {
     e.preventDefault();
     setBusy(true)
     setError('')
     try {
       const endpoint = state === 'register' ? '/api/user/register' : '/api/user/login'
       const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${endpoint}`, {
         method: 'POST', headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(state === 'register' ? { name, email, password } : { email, password })
       })
       const data = await response.json()
       if (!response.ok || !data.success) {
         setError(data.message || 'Unable to create account')
         return
       }
       localStorage.setItem('token', data.token)
       setUser({ _id: data.user?._id, name: data.user?.name || name, email, credits: data.user?.credits ?? 20 })
       await fetchUserChats(data.token)
     } catch {
       setError('Unable to connect to the server. Please try again.')
     } finally { setBusy(false) }
    }


  return <main className="auth">
    <section className="art">
      <Brand />
      <div><h1>What’s on<br/>your mind?</h1>
      <p>Ask a question, sketch an idea, or write your next line of code.</p></div>
      <Waves />
    </section>
    <form onSubmit={handleSubmit}>
      <div className="md:hidden"><Brand /></div>
      <h1>{register ? 'Create an account' : 'Welcome back'}</h1>
      <p className="muted">{register ? 'Sign up to start chatting with Nexora AI.' : 'Log in to continue to Nexora AI.'}</p>
      {register && <label>Name<div><User/><input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required /></div></label>}
      <label>Email address<div><Mail/><input autoComplete="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required /></div></label>
      <label>Password<div><Lock/><input autoComplete={register ? 'new-password' : 'current-password'} type={visible?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required />
        <button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(!visible)}>{visible?<EyeOff/>:<Eye/>}</button>
      </div></label>
      {error && <p role="alert" className="text-rose-500 mt-4">{error}</p>}
      <button disabled={busy} className="primary">{busy?'Please wait…':register?'Create account':'Log in'}<ArrowRight size={18}/></button>
      <p className="muted text-center">{register?'Already have an account?':'Don’t have an account?'}{' '}
        <button type="button" disabled={busy} onClick={() => {setState(register?'login':'register');setError('');setPassword('');setVisible(false)}}>{register?'Log in':'Sign up'}</button>
      </p>
    </form>
  </main>
}
export default Login
