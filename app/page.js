import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default async function Home({ searchParams }) {
  const page = parseInt(searchParams?.page || '1')
  const search = searchParams?.search || ''
  const pageSize = 6
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase
    .from('posts')
    .select('id, title, image_url, summary, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (search) query = query.ilike('title', `%${search}%`)

  const { data: posts, count } = await query
  const totalPages = Math.ceil((count || 0) / pageSize)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Blog</h1>
        <div className="flex gap-3">
          <Link href="/auth" className="border px-4 py-2 rounded hover:bg-gray-100">Login</Link>
          <Link href="/posts/create" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            New Post
          </Link>
        </div>
      </div>

      {/* Search bar */}
      <form className="mb-8">
        <input
          name="search"
          defaultValue={search}
          placeholder="Search posts..."
          className="w-full border p-3 rounded-lg"
        />
      </form>

      {/* Posts grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts?.map(post => (
          <Link href={`/posts/${post.id}`} key={post.id}>
            <div className="border rounded-xl overflow-hidden hover:shadow-lg transition">
              {post.image_url && (
                <img src={post.image_url} alt={post.title} className="w-full h-48 object-cover" />
              )}
              <div className="p-4">
                <h2 className="font-bold text-lg mb-2">{post.title}</h2>
                <p className="text-gray-600 text-sm line-clamp-3">{post.summary}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-10">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
          <Link
            key={p}
            href={`/?page=${p}${search ? `&search=${search}` : ''}`}
            className={`px-4 py-2 rounded border ${p === page ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}
          >
            {p}
          </Link>
        ))}
      </div>
    </div>
  )
}