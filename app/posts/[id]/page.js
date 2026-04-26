import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import CommentSection from '@/components/CommentSection'

export default async function PostPage({ params }) {
  const resolvedParams = await Promise.resolve(params)
  const id = resolvedParams.id

  const { data: post } = await supabase
    .from('posts')
    .select('*, users(name)')
    .eq('id', id)
    .single()

  const { data: comments } = await supabase
    .from('comments')
    .select('*, users(name)')
    .eq('post_id', id)
    .order('created_at', { ascending: true })

  if (!post) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Post not found.</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            ✍️ BlogSpace
          </Link>
          <Link href="/" className="text-sm text-gray-600 hover:text-blue-600">
            ← Back to posts
          </Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-10">
        {post.image_url ? (
          <img src={post.image_url} alt={post.title}
            className="w-full h-72 object-cover rounded-2xl mb-8" />
        ) : (
          <div className="w-full h-72 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl mb-8 flex items-center justify-center">
            <span className="text-8xl">📝</span>
          </div>
        )}

        <h1 className="text-4xl font-bold text-gray-900 mb-3">{post.title}</h1>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {post.users?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">{post.users?.name}</p>
            <p className="text-xs text-gray-400">
              {new Date(post.created_at).toLocaleDateString('en-US', {
                month: 'long', day: 'numeric', year: 'numeric'
              })}
            </p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">✨</span>
            <p className="text-blue-700 font-semibold text-sm uppercase tracking-wide">
              AI Generated Summary
            </p>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">{post.summary}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-10">
          <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{post.body}</p>
        </div>

        <div className="mb-8">
          <Link href={`/posts/${post.id}/edit`} className="text-sm text-blue-600 hover:underline">
            ✏️ Edit this post
          </Link>
        </div>

        <CommentSection postId={id} initialComments={comments || []} />
      </div>
    </div>
  )
}