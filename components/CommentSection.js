'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function CommentSection({ postId, initialComments }) {
  const [comments, setComments] = useState(initialComments || [])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)

  async function addComment() {
    if (!text.trim()) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Please login to comment')
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        user_id: user.id,
        comment_text: text
      })
      .select('*, users(name)')
      .single()

    if (!error) {
      setComments([...comments, data])
      setText('')
    }
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        💬 Comments ({comments.length})
      </h2>

      {comments.length === 0 && (
        <p className="text-gray-400 text-sm mb-6">
          No comments yet. Be the first!
        </p>
      )}

      <div className="space-y-4 mb-8">
        {comments.map(c => (
          <div key={c.id} className="flex gap-3">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-sm flex-shrink-0">
              {c.users?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="bg-gray-50 rounded-xl px-4 py-3 flex-1">
              <p className="font-medium text-sm text-gray-800 mb-1">
                {c.users?.name}
              </p>
              <p className="text-gray-600 text-sm">{c.comment_text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t pt-6">
        <textarea
          className="w-full border border-gray-300 p-3 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          placeholder="Write a comment..."
          value={text}
          onChange={e => setText(e.target.value)}
          rows={3}
        />
        <button
          onClick={addComment}
          disabled={loading || !text.trim()}
          className="mt-3 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {loading ? 'Posting...' : 'Post Comment'}
        </button>
      </div>
    </div>
  )
}