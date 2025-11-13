'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function PricingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Handle Stripe checkout session creation
  const handleCheckout = async () => {
    setLoading(true)
    setError(null)

    try {
      // Call API to create Stripe checkout session
      const response = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to create checkout session')
      }

      const data = await response.json()
      
      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error('No checkout URL received')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Subscribe to LinkedIn Ghostwriter
        </h1>
        
        <p className="text-lg text-gray-400 mb-12">
          Get unlimited access to AI-powered LinkedIn post generation
        </p>

        {/* Pricing card */}
        <div className="p-8 mb-8">
          <div className="text-center">
            <div className="text-5xl font-bold text-white mb-2">$29</div>
            <div className="text-gray-400 mb-8">per month</div>
            
            <ul className="text-left space-y-3 mb-8 max-w-md mx-auto">
              <li className="flex items-start">
                <span className="text-purple-500 mr-2">✓</span>
                <span className="text-gray-300">Generate unlimited LinkedIn posts</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-500 mr-2">✓</span>
                <span className="text-gray-300">5 unique posts per generation</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-500 mr-2">✓</span>
                <span className="text-gray-300">Customizable tone and style</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-500 mr-2">✓</span>
                <span className="text-gray-300">No credit card required for trial</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-900/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6 max-w-md mx-auto">
            {error}
          </div>
        )}

        {/* Checkout button */}
        <button
          onClick={handleCheckout}
          disabled={loading}
          className="w-full max-w-md mx-auto bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:opacity-50 text-white font-semibold px-6 py-4 rounded-xl transition-colors duration-200 disabled:cursor-not-allowed block"
        >
          {loading ? 'Processing...' : 'Subscribe for $29/month'}
        </button>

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

