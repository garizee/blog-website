import { createClient } from '@supabase/supabase-js'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req) {
  try {
    const { title, body, image_url, author_id } = await req.json()

    // Try to generate AI summary — if it fails, use a fallback
    let summary = ''
    try {
      const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY)
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
      const result = await model.generateContent(
        `Summarize this blog post in approximately 200 words:\n\nTitle: ${title}\n\n${body}`
      )
      summary = result.response.text()
    } catch (aiError) {
      console.log('AI summary failed, using fallback:', aiError.message)
      // Fallback — use first 200 characters of body as summary
      summary = body.substring(0, 200) + '...'
    }

    // Save post + summary to database
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    )

    const { data, error } = await supabase
      .from('posts')
      .insert({ title, body, image_url, author_id, summary })
      .select()
      .single()

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json(data)

  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}