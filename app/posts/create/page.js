'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function CreatePost() {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { 
        router.push('/auth')
        return 
      }

      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (!profile) {
        await supabase.from('users').insert({
          id: user.id,
          email: user.email,
          name: user.email.split('@')[0],
          role: 'viewer'
        })
        alert('Only authors can create posts')
        router.push('/')
        return
      }

      if (profile.role === 'viewer') {
        alert('Only authors can create posts')
        router.push('/')
        return
      }

      setUser(user)
      setReady(true)
    }
    getUser()
  }, [])

  async function handleSubmit() {
    if (!title || !body) return alert('Title and body are required')
    setLoading(true)

    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        body,
        image_url: imageUrl,
        author_id: user.id
      })
    })

    const data = await res.json()
    if (data.error) {
      alert('Error: ' + data.error)
      setLoading(false)
      return
    }

    router.push(`/posts/${data.id}`)
  }

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Loading...</p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Create New Post</h1>

      <input
        className="w-full border p-3 rounded mb-4 text-gray-900"
        placeholder="Post title"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <input
        className="w-full border p-3 rounded mb-4 text-gray-900"
        placeholder="Featured image URL (optional)"
        value={imageUrl}
        onChange={e => setImageUrl(e.target.value)}
      />

      <textarea
        className="w-full border p-3 rounded mb-4 h-64 text-gray-900"
        placeholder="Write your post content here..."
        value={body}
        onChange={e => setBody(e.target.value)}
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 rounded font-semibold hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? '✨ Generating summary & saving...' : 'Publish Post'}
      </button>
    </div>
  )
}