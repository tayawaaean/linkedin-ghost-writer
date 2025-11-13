import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json()
    const { name, jobTitle, audience, tone, topics } = body

    // Validate required fields
    if (!name || !jobTitle || !audience || !tone || !topics) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Validate OpenAI API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Initialize OpenAI client (lazy initialization to avoid build-time errors)
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    // Construct the system prompt
    const systemPrompt = 'You are a professional LinkedIn ghostwriter who writes concise, engaging, high-value LinkedIn posts. Each post should begin with a 1-sentence hook, have 2-4 sentences of body text (story, lesson, or insight), and end with 1 engaging call-to-action.'

    // Construct the user prompt
    const userPrompt = `User Profile: ${name}
Job Title: ${jobTitle}
Audience: ${audience}
Tone: ${tone}
Topics or Goals: ${topics}

Write 5 unique LinkedIn posts that:
- Begin with a 1-sentence hook
- Have 2-4 sentences of body text (story, lesson, or insight)
- End with 1 engaging call-to-action

Return ONLY a valid JSON object in this exact format:
{"posts":[{"id":1,"text":"..."},{"id":2,"text":"..."},{"id":3,"text":"..."},{"id":4,"text":"..."},{"id":5,"text":"..."}]}

Do not include any other text, explanations, or markdown formatting. Only return the JSON object.`

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 2000,
    })

    // Extract the response text
    const responseText = completion.choices[0]?.message?.content || ''

    // Try to parse JSON from response
    let posts
    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        posts = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('No JSON found in response')
      }
    } catch (parseError) {
      // Fallback: split text into 5 posts if JSON parsing fails
      const postTexts = responseText
        .split(/\n\n+/)
        .filter((text) => text.trim().length > 0)
        .slice(0, 5)

      posts = {
        posts: postTexts.map((text, index) => ({
          id: index + 1,
          text: text.trim(),
        })),
      }
    }

    // Validate posts structure
    if (!posts.posts || !Array.isArray(posts.posts) || posts.posts.length === 0) {
      return NextResponse.json(
        { error: 'Failed to generate valid posts' },
        { status: 500 }
      )
    }

    // Ensure we have exactly 5 posts
    const finalPosts = posts.posts.slice(0, 5).map((post: any, index: number) => ({
      id: index + 1,
      text: post.text || post,
    }))

    return NextResponse.json({ posts: finalPosts })
  } catch (error) {
    console.error('Error generating posts:', error)
    return NextResponse.json(
      { error: 'Failed to generate posts. Please try again.' },
      { status: 500 }
    )
  }
}

