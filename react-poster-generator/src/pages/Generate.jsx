import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Form from '../components/Form'
import { ArrowLeft, Save, RefreshCw, Image as ImageIcon, Loader2 } from 'lucide-react'

export default function Generate({ session }) {
  const navigate = useNavigate()
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState(null)
  const [formDataCache, setFormDataCache] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async (formData) => {
    setIsGenerating(true)
    setError('')
    setSaveSuccess(false)
    setFormDataCache(formData)
    
    try {
      // Craft the prompt
      const prompt = `Create a promotional poster for "${formData.title}". Context: ${formData.description}. Theme: ${formData.theme}. Vibe: ${formData.vibe}. High quality, trending on artstation, masterpiece, UHD, bold typography.`
      
      // Call AI Image API. 
      // Using Pollinations to fulfill image generation without requiring a paid API key for now.
      // If VITE_AI_API_KEY is provided, you can swap this with OpenAI fetch call.
      const seed = Math.floor(Math.random() * 1000000)
      // Using Vite Proxy to bypass adblockers securely on localhost
      const encodedPrompt = encodeURIComponent(prompt)
      const imageUrl = `/api/pollinations/prompt/${encodedPrompt}?width=800&height=1200&nologo=true&seed=${seed}`
      
      // We set the result immediately. The DOM <img> element will natively handle fetching 
      // the large image and provide visual feedback to the user without blocking JS.
      setResult({
        title: formData.title,
        description: formData.description,
        image_url: imageUrl
      })
      
    } catch (err) {
      console.error(err)
      setError('Failed to configure poster generation. Please try again.')
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!result) return
    setIsSaving(true)
    try {
      const { error } = await supabase
        .from('posters')
        .insert([
          { 
            user_id: session.user.id, 
            title: result.title, 
            description: result.description, 
            image_url: result.image_url 
          }
        ])
        
      if (error) throw error
      setSaveSuccess(true)
    } catch (err) {
      console.error('Save error:', err)
      setError('Could not save to database. Check RLS policies.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDownload = async () => {
    if (!result) return
    try {
      const resp = await fetch(result.image_url)
      const blob = await resp.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `poster-${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch(err) {
      window.open(result.image_url, '_blank')
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      <button 
        onClick={() => navigate('/')} 
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
      >
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Side: Form */}
        <div className="glass p-6 md:p-8 rounded-2xl w-full">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Design your Poster</h1>
            <p className="text-gray-400">Describe your ideas, choose your vibe, and let AI do the rest.</p>
          </div>
          
          {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6">{error}</div>}
          
          <Form onSubmit={handleGenerate} isGenerating={isGenerating} />
        </div>

        {/* Right Side: Result Preview */}
        <div className="glass p-6 md:p-8 rounded-2xl w-full min-h-[600px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <ImageIcon className="text-purple-500" />
              Preview
            </h2>
          </div>

          <div className="flex-grow flex items-center justify-center bg-gray-900/50 rounded-xl border border-gray-700/50 overflow-hidden relative">
            {/* Show spinner while generating is true */}
            {isGenerating && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-gray-900/80 backdrop-blur-sm text-purple-400">
                <Loader2 size={48} className="animate-spin" />
                <p className="font-medium animate-pulse">Rendering your vision...</p>
              </div>
            )}
            
            {result ? (
              <img 
                src={result.image_url} 
                alt="Generated Poster" 
                className={`w-full h-full object-cover transition-opacity duration-1000 ${isGenerating ? 'opacity-0' : 'opacity-100'}`}
                onLoad={() => setIsGenerating(false)}
                onError={() => {
                  setIsGenerating(false)
                  setError('Network block: Unable to load the generated image directly. Do you have an adblocker running?')
                }}
              />
            ) : !isGenerating && (
              <div className="text-gray-500 flex flex-col items-center gap-4">
                <ImageIcon size={64} className="opacity-20" />
                <p>Your generated poster will appear here</p>
              </div>
            )}
          </div>

          {result && !isGenerating && (
            <div className="mt-6 flex flex-wrap gap-4">
              <button 
                onClick={handleDownload}
                className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 font-semibold py-3 px-4 rounded-xl transition-colors"
              >
                Download
              </button>
              <button 
                onClick={() => handleGenerate(formDataCache)}
                className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 font-semibold py-3 px-4 rounded-xl transition-colors"
              >
                <RefreshCw size={18} /> Regenerate
              </button>
              <button 
                onClick={handleSave}
                disabled={isSaving || saveSuccess}
                className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 font-semibold py-3 px-4 rounded-xl transition-colors ${
                  saveSuccess 
                    ? 'bg-green-600/20 text-green-400 border border-green-600/50 cursor-default'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg hover:shadow-purple-500/25'
                }`}
              >
                {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                {saveSuccess ? 'Saved to Gallery' : 'Save Poster'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
