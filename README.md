# LinkedIn Ghostwriter - AI SaaS MVP

A production-ready AI-powered SaaS tool that generates personalized LinkedIn posts based on user input. Built with Next.js 14, OpenAI GPT-4o, and Stripe subscriptions.

## Overview

LinkedIn Ghostwriter is an AI SaaS MVP that helps users create engaging LinkedIn content. Users provide their profile details, target audience, preferred tone, and topics, and the AI generates 5 unique, personalized LinkedIn posts ready to publish.

### Key Features

- **AI-Powered Generation**: Uses OpenAI GPT-4o to create high-quality LinkedIn posts
- **Personalized Content**: Customizes posts based on user profile, job title, audience, and tone
- **Subscription Model**: Stripe-powered monthly subscription at $29/month
- **Stateless Architecture**: No database required - simple and scalable
- **Modern UI**: Clean, responsive design built with TailwindCSS
- **Production Ready**: Configured for deployment on Vercel

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS v4
- **AI**: OpenAI GPT-4o API
- **Payments**: Stripe Checkout
- **Deployment**: Vercel

## Installation

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- OpenAI API key
- Stripe account with API keys

### Step 1: Clone and Install

```bash
# Navigate to project directory
cd linkedin-ghostwriter

# Install dependencies
npm install
```

### Step 2: Environment Variables

1. Copy the example environment file:
```bash
cp .env.local.example .env.local
```

2. Open `.env.local` and fill in your credentials:

```env
# OpenAI API Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key-here
STRIPE_PRICE_ID=price_your-stripe-price-id-here

# Base URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000  # For local development
```

### Step 3: Get OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Navigate to API Keys section
4. Click "Create new secret key"
5. Copy the key and add it to `.env.local`

### Step 4: Set Up Stripe

1. **Create Stripe Account**
   - Go to [Stripe Dashboard](https://dashboard.stripe.com/register)
   - Complete account setup

2. **Get API Keys**
   - Navigate to [API Keys](https://dashboard.stripe.com/test/apikeys)
   - Copy your "Secret key" (starts with `sk_test_` for test mode)
   - Add it to `.env.local` as `STRIPE_SECRET_KEY`

3. **Create a Product and Price**
   - Go to [Products](https://dashboard.stripe.com/test/products)
   - Click "Add product"
   - Name: "LinkedIn Ghostwriter Subscription"
   - Pricing: $29/month (recurring)
   - Copy the Price ID (starts with `price_`)
   - Add it to `.env.local` as `STRIPE_PRICE_ID`

4. **Configure Webhook (Optional for production)**
   - Go to [Webhooks](https://dashboard.stripe.com/test/webhooks)
   - Add endpoint: `https://your-domain.com/api/webhooks/stripe`
   - Select events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

### Step 5: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
linkedin-ghostwriter/
├── app/
│   ├── api/
│   │   ├── generate/
│   │   │   └── route.ts          # OpenAI post generation endpoint
│   │   └── create-checkout/
│   │       └── route.ts          # Stripe checkout session creation
│   ├── app/
│   │   └── page.tsx              # Main app page with form
│   ├── pricing/
│   │   └── page.tsx              # Pricing/checkout page
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   └── globals.css               # Global styles
├── .env.local.example            # Environment variables template
├── next.config.js                # Next.js configuration
├── package.json                  # Dependencies
├── tailwind.config.ts            # TailwindCSS configuration
└── README.md                     # This file
```

## API Routes

### POST `/api/generate`

Generates 5 LinkedIn posts based on user input.

**Request Body:**
```json
{
  "name": "John Doe",
  "jobTitle": "Senior Software Engineer",
  "audience": "Tech professionals, startup founders",
  "tone": "professional",
  "topics": "AI in software development, thought leadership"
}
```

**Response:**
```json
{
  "posts": [
    {
      "id": 1,
      "text": "Post content here..."
    },
    ...
  ]
}
```

### POST `/api/create-checkout`

Creates a Stripe Checkout session for subscription.

**Response:**
```json
{
  "url": "https://checkout.stripe.com/..."
}
```

## Deployment to Vercel

### Step 1: Prepare for Deployment

1. Update `.env.local` with production values:
```env
NEXT_PUBLIC_BASE_URL=https://linkedin-ghostwriter.ai
```

2. Build the project locally to check for errors:
```bash
npm run build
```

### Step 2: Deploy to Vercel

1. **Install Vercel CLI** (optional):
```bash
npm i -g vercel
```

2. **Deploy via Vercel Dashboard**:
   - Go to [Vercel](https://vercel.com)
   - Sign in with GitHub/GitLab/Bitbucket
   - Click "New Project"
   - Import your repository
   - Configure environment variables:
     - `OPENAI_API_KEY`
     - `STRIPE_SECRET_KEY`
     - `STRIPE_PRICE_ID`
     - `NEXT_PUBLIC_BASE_URL` (set to your domain)
   - Click "Deploy"

3. **Or deploy via CLI**:
```bash
vercel
```

### Step 3: Add Custom Domain

1. In Vercel dashboard, go to your project settings
2. Navigate to "Domains"
3. Add `linkedin-ghostwriter.ai`
4. Follow DNS configuration instructions
5. Update `NEXT_PUBLIC_BASE_URL` in Vercel environment variables

### Step 4: Update Stripe Configuration

1. Update Stripe Checkout success URL to use your domain:
   - The code automatically uses `NEXT_PUBLIC_BASE_URL`
   - Ensure it's set correctly in Vercel environment variables

2. For production, switch to live mode:
   - Get live API keys from Stripe Dashboard
   - Update `STRIPE_SECRET_KEY` in Vercel
   - Create a live price and update `STRIPE_PRICE_ID`

## Testing

### Test OpenAI Integration

1. Start the dev server: `npm run dev`
2. Navigate to `/app`
3. Fill in the form with test data
4. Click "Generate Posts"
5. Verify 5 posts are generated

### Test Stripe Integration

1. Navigate to `/pricing`
2. Click "Subscribe for $29/month"
3. Use Stripe test card: `4242 4242 4242 4242`
4. Use any future expiry date and any CVC
5. Complete checkout
6. Verify redirect to `/app`

## Loom Recording Instructions

After deployment, create a 5-minute walkthrough demo:

1. **Introduction (30 seconds)**
   - Show landing page
   - Explain what the tool does

2. **Pricing Flow (1 minute)**
   - Navigate to pricing page
   - Show subscription options
   - Click checkout (use test mode)

3. **App Demo (3 minutes)**
   - Show the form
   - Fill in sample data:
     - Name: "Sarah Chen"
     - Job Title: "Product Manager"
     - Audience: "Tech professionals, startup founders"
     - Tone: "Professional"
     - Topics: "Building products, leadership insights"
   - Generate posts
   - Show the 5 generated posts
   - Demonstrate copy functionality

4. **Closing (30 seconds)**
   - Highlight key features
   - Mention subscription benefits

## Troubleshooting

### OpenAI API Errors

- **Error: "API key not configured"**
  - Check `.env.local` has `OPENAI_API_KEY` set
  - Restart dev server after adding env vars

- **Error: "Rate limit exceeded"**
  - Check your OpenAI account usage limits
  - Consider upgrading your OpenAI plan

### Stripe Errors

- **Error: "Stripe secret key not configured"**
  - Verify `STRIPE_SECRET_KEY` in `.env.local`
  - Ensure key starts with `sk_test_` (test) or `sk_live_` (production)

- **Error: "Price ID not found"**
  - Verify `STRIPE_PRICE_ID` matches a price in your Stripe dashboard
  - Ensure price is set to recurring monthly

### Build Errors

- **TypeScript errors**
  - Run `npm install` to ensure all dependencies are installed
  - Check `tsconfig.json` is properly configured

- **Module not found**
  - Delete `node_modules` and `.next` folders
  - Run `npm install` again

## License

This project is private and proprietary.

## Support

For issues or questions, please check:
- Next.js documentation: https://nextjs.org/docs
- OpenAI API docs: https://platform.openai.com/docs
- Stripe docs: https://stripe.com/docs

---

**Built with ❤️ for rapid MVP deployment**

