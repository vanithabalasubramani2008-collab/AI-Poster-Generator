import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import PosterCard from '../components/PosterCard'
import { LayoutDashboard, Wand2, RefreshCw } from 'lucide-react'

export default function Dashboard({ session }) {
  const [posters, setPosters] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosters()
  }, [])

  async function fetchPosters() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('posters')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setPosters(data || [])
    } catch (error) {
      console.error('Error fetching posters:', error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <LayoutDashboard className="text-purple-500" />
            Your Gallery
          </h1>
          <p className="text-gray-400 mt-2">Manage and download your generated posters</p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={fetchPosters}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link 
            to="/generate"
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition-colors font-semibold shadow-lg shadow-purple-500/20"
          >
            <Wand2 size={18} />
            Create New
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      ) : posters.length === 0 ? (
        <div className="glass text-center py-20 rounded-2xl">
          <div className="bg-gray-800/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Wand2 size={32} className="text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">No posters yet</h2>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            You haven't generated any posters yet. Let's change that and bring your ideas to life!
          </p>
          <Link 
            to="/generate"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 px-6 py-3 rounded-xl transition-all font-semibold shadow-lg shadow-purple-500/30"
          >
            Start Creating <Wand2 size={20} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {posters.map((poster) => (
            <PosterCard key={poster.id} poster={poster} />
          ))}
        </div>
      )}
    </div>
  )
}
