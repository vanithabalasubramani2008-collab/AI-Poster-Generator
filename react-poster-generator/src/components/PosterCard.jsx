import React from 'react'
import { Download } from 'lucide-react'

export default function PosterCard({ poster }) {
  const handleDownload = async () => {
    try {
      const response = await fetch(poster.image_url)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${poster.title.replace(/\s+/g, '-').toLowerCase()}-poster.png`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      console.error('Download failed:', err)
      window.open(poster.image_url, '_blank')
    }
  }

  return (
    <div className="glass rounded-xl overflow-hidden group transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 hover:-translate-y-2">
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-800">
        <img 
          src={poster.image_url} 
          alt={poster.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <button 
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md py-2 rounded-lg font-medium transition-colors"
          >
            <Download size={18} /> Download
          </button>
        </div>
      </div>
      <div className="p-4 bg-gray-900/80">
        <h3 className="font-bold text-lg truncate mb-1" title={poster.title}>{poster.title}</h3>
        <p className="text-gray-400 text-sm line-clamp-2" title={poster.description}>{poster.description}</p>
      </div>
    </div>
  )
}
