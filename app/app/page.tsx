'use client'

import { useState } from 'react'

interface Post {
  id: number
  text: string
}

export default function AppPage() {
  // Form state
  const [name, setName] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [audience, setAudience] = useState('')
  const [tone, setTone] = useState('professional')
  const [topics, setTopics] = useState('')
  
  // Generation state
  const [loading, setLoading] = useState(false)
  const [posts, setPosts] = useState<Post[]>([])
  const [error, setError] = useState<string | null>(null)

  // Handle form submission
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setPosts([])

    try {
      // Call API to generate posts
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          jobTitle,
          audience,
          tone,
          topics,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate posts')
      }

      const data = await response.json()
      
      if (data.posts && Array.isArray(data.posts)) {
        setPosts(data.posts)
      } else {
        throw new Error('Invalid response format')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while generating posts')
    } finally {
      setLoading(false)
    }
  }

  // Handle copy to clipboard
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // You could add a toast notification here
      alert('Post copied to clipboard!')
    } catch (err) {
      alert('Failed to copy to clipboard')
    }
  }

  return (
    <div className="min-h-screen bg-black py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            LinkedIn Post Generator
          </h1>
          <p className="text-lg text-gray-400">
            Fill in your details below to generate personalized LinkedIn posts
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleGenerate} className="bg-gray-900 rounded-xl p-6 md:p-8 mb-8 border border-gray-800">
          <div className="space-y-6">
            {/* Name input */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-2 bg-black border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="John Doe"
              />
            </div>

            {/* Job Title input */}
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-300 mb-2">
                Job Title
              </label>
              <input
                type="text"
                id="jobTitle"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                required
                className="w-full px-4 py-2 bg-black border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="Senior Software Engineer"
              />
            </div>

            {/* Audience input */}
            <div>
              <label htmlFor="audience" className="block text-sm font-medium text-gray-300 mb-2">
                Audience or Target Market
              </label>
              <input
                type="text"
                id="audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                required
                className="w-full px-4 py-2 bg-black border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="Tech professionals, startup founders"
              />
            </div>

            {/* Tone dropdown */}
            <div>
              <label htmlFor="tone" className="block text-sm font-medium text-gray-300 mb-2">
                Tone
              </label>
              <select
                id="tone"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                required
                className="w-full px-4 py-2 bg-black border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="witty">Witty</option>
                <option value="humble">Humble</option>
              </select>
            </div>

            {/* Topics input */}
            <div>
              <label htmlFor="topics" className="block text-sm font-medium text-gray-300 mb-2">
                Topics or Goals
              </label>
              <textarea
                id="topics"
                value={topics}
                onChange={(e) => setTopics(e.target.value)}
                required
                rows={4}
                className="w-full px-4 py-2 bg-black border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="Share insights about AI in software development, build thought leadership, engage with tech community"
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-xl transition-colors duration-200 disabled:cursor-not-allowed"
            >
              {loading ? 'Generating Posts...' : 'Generate Posts'}
            </button>
          </div>
        </form>

        {/* Error message */}
        {error && (
          <div className="bg-red-900/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="bg-gray-900 rounded-xl p-8 text-center border border-gray-800">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-400">Generating your LinkedIn posts...</p>
          </div>
        )}

        {/* Generated posts */}
        {posts.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-4">Generated Posts</h2>
            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-gray-900 rounded-xl p-6 border-l-4 border-purple-600 border border-gray-800"
              >
                <div className="mb-4">
                  <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {post.text}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(post.text)}
                  className="bg-gray-800 hover:bg-gray-700 text-white font-medium px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Back link */}
        <div className="mt-8 text-center">
          <a
            href="/"
            className="text-purple-500 hover:text-purple-400 underline"
          >
            ← Back to home
          </a>
        </div>
      </div>
    </div>
  )
}

