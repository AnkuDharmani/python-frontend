import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom'
import { api } from './api'
import { Login, Signup, Forgot, Reset } from './Auth'
import { Dashboard, Posts } from './Pages'
import './styles.css'

const loggedIn = () => !!localStorage.getItem('token')
const Guest = () => loggedIn() ? <Navigate to="/dashboard" replace /> : <Outlet />

function Layout() {
  const [user, setUser] = useState(null)
  useEffect(() => { if (loggedIn()) api('/user').then(setUser).catch(() => {}) }, [])
  if (!loggedIn()) return <Navigate to="/login" replace />

  async function logout() {
    await api('/logout', { method: 'POST' }).catch(() => {})
    localStorage.removeItem('token')
    window.location.assign('/login')
  }
  return (
    <div className="shell">
      <aside>
        <strong>Admin panel</strong>
        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/posts">Posts</NavLink>
        </nav>
        <div className="who">
          <span>{user?.name}</span>
          <button className="ghost" onClick={logout}>Log out</button>
        </div>
      </aside>
      <main><Outlet context={user} /></main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route element={<Guest />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<Forgot />} />
      </Route>
      <Route path="/reset-password" element={<Reset />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/posts" element={<Posts />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </BrowserRouter>
)
