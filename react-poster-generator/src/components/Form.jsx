import React, { useState } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'

export default function Form({ onSubmit, isGenerating }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    theme: 'vibrant',
    vibe: 'modern'
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Poster Title / Event Name</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g. Neon Nights College Fest"
          className="w-full bg-gray-800/50 border border-gray-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all placeholder:text-gray-600"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Situation / Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe the exact scene. e.g. A futuristic college fest poster with neon lights, DJ in background, energetic dancers, cyberpunk style"
          rows={4}
          className="w-full bg-gray-800/50 border border-gray-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all placeholder:text-gray-600 resize-none"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Theme</label>
          <select
            name="theme"
            value={formData.theme}
            onChange={handleChange}
            className="w-full bg-gray-800/50 border border-gray-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 transition-all"
          >
            <option value="vibrant">Vibrant & Colorful</option>
            <option value="dark">Dark & Cinematic</option>
            <option value="minimal">Minimal & Clean</option>
            <option value="retro">Retro / Vintage</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Vibe</label>
          <select
            name="vibe"
            value={formData.vibe}
            onChange={handleChange}
            className="w-full bg-gray-800/50 border border-gray-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 transition-all"
          >
            <option value="modern">Modern Professional</option>
            <option value="energetic">Energetic & Party</option>
            <option value="elegant">Elegant & Luxury</option>
            <option value="artistic">Artistic & Abstract</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isGenerating}
        className="w-full relative group overflow-hidden bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-0.5 transition-all hover:shadow-[0_0_40px_8px_rgba(168,85,247,0.3)] disabled:opacity-70 disabled:cursor-not-allowed"
      >
        <span className="block w-full px-4 py-3 bg-gray-900/50 rounded-[10px] transition-all group-hover:bg-transparent">
          <div className="flex items-center justify-center gap-2 font-bold text-white text-lg">
            {isGenerating ? (
              <>
                <Loader2 className="animate-spin" />
                Crafting Masterpiece...
              </>
            ) : (
              <>
                <Sparkles className="text-yellow-400" />
                Generate Poster
              </>
            )}
          </div>
        </span>
      </button>
    </form>
  )
}
