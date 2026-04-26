'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function EditPost({ params }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }

      const { data: profile } = await supabase
        .from('users').select('role').eq('id', user.id).single()

      const { data: post } = await supabase
        .from('posts').select('*').eq('id', params.id).single()

      if (!post) { router.push('/'); return }

      // Block viewers and authors editing someone else's post
      if (profile.role === 'viewer' ||
        (profile.role === 'author' && post.author_id !== user.id)) {
        alert('You do not have permission to edit this post')
        router.push('/')
        return
      }

      setTitle(post.title)
      setBody(post.body)
      setImageUrl(post.image_url || '')
      setReady(true)
    }
    load()
  }, [])

  async function handleSave() {
    if (!title || !body) return alert('Title and body are required')
    setLoading(true)

    const { error } = await supabase
      .from('posts')
      .update({ title, body, image_url: imageUrl })
      .eq('id', params.id)

    if (error) {
      alert('Error saving: ' + error.message)
      setLoading(false)
      return
    }

    router.push(`/posts/${params.id}`)
  }

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-4xl mb-3">⏳</p>
        <p className="text-gray-500">Loading...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            ✍️ BlogSpace
          </Link>
          <Link
            href={`/posts/${params.id}`}
            className="text-sm text-gray-600 hover:text-blue-600"
          >
            ← Back to post
          </Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Post</h1>
        <p className="text-gray-500 mb-8 text-sm">
          Make your changes below and save.
        </p>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              className="w-full border border-gray-300 p-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Post title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Featured Image URL <span className="text-gray-400">(optional)</span>
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea
              className="w-full border border-gray-300 p-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 h-64 resize-none"
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder="Write your content here..."
            />
          </div>

          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 transition"
          >
            {loading ? 'Saving...' : '💾 Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}