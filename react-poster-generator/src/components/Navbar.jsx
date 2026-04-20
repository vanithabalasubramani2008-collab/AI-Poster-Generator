import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Wand2, LayoutDashboard, LogOut } from 'lucide-react'

export default function Navbar() {
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <nav className="glass sticky top-0 z-50 flex items-center justify-between px-6 py-4 rounded-b-2xl mx-2 md:mx-8 mt-2">
      <Link to="/" className="text-xl font-bold flex items-center gap-2 bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
        <Wand2 className="text-purple-500" />
        AI Poster Gen
      </Link>
      
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 hover:text-purple-400 transition-colors">
          <LayoutDashboard size={20} />
          <span className="hidden md:inline">Dashboard</span>
        </Link>
        <Link to="/generate" className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition-colors font-semibold">
          <Wand2 size={20} />
          Create
        </Link>
        <button onClick={handleLogout} className="flex items-center gap-2 hover:text-red-400 transition-colors ml-4">
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  )
}
