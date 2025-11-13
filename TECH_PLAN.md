# LinkedIn Ghostwriter - Technical Plan & Architecture

## Current Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS v4
- **Deployment**: Vercel

### Backend/APIs
- **AI**: OpenAI GPT-4o API
- **Payments**: Stripe Checkout & Subscriptions
- **Hosting**: Vercel Serverless Functions

### Infrastructure
- **CDN**: Vercel Edge Network
- **Domain**: linkedin-ghostwriter.ai
- **SSL**: Automatic (Vercel)

---

## Architecture Overview

```
┌─────────────────┐
│   User Browser  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Next.js App    │
│  (Vercel)       │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌──────────┐
│ OpenAI │ │  Stripe  │
│  API   │ │   API    │
└────────┘ └──────────┘
```

### Request Flow

1. **User visits** → Vercel CDN serves static pages
2. **Form submission** → Next.js API route (`/api/generate`)
3. **API route** → Calls OpenAI GPT-4o
4. **Response** → Returns 5 posts to frontend
5. **Checkout** → Stripe Checkout session created
6. **Payment** → Stripe webhook (future: subscription management)

---

## Scalability Plan

### Current Capacity (MVP)

- **Concurrent Users**: 100+ (Vercel serverless)
- **API Calls**: Unlimited (OpenAI rate limits apply)
- **Database**: None (stateless)
- **Storage**: None (no file uploads)

### Scaling Strategy

#### Phase 1: 0-1,000 Users
- **Current stack sufficient**
- Vercel handles scaling automatically
- No changes needed

#### Phase 2: 1,000-10,000 Users
- **Add caching layer** (Redis/Vercel KV)
- **Rate limiting** per user
- **API request queuing** (if needed)
- **Cost**: $0-50/month

#### Phase 3: 10,000+ Users
- **Database** (PostgreSQL) for user management
- **Queue system** (Bull/BullMQ) for AI requests
- **CDN optimization** for static assets
- **Cost**: $100-300/month

---

## Automation Stack Integration

### Week 1-2 Additions

#### 1. Analytics Integration

**Google Analytics 4**
```typescript
// app/layout.tsx
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <GoogleAnalytics gaId="G-XXXXXXXXXX" />
      </body>
    </html>
  )
}
```

**Mixpanel/Amplitude**
- Track: Page views, button clicks, form submissions
- Funnel: Landing → Pricing → Checkout → Payment
- Events: Post generation, copy actions, errors

#### 2. Email Automation

**ConvertKit Integration**
```typescript
// app/api/newsletter/route.ts
export async function POST(request: Request) {
  const { email } = await request.json()
  
  // Add to ConvertKit
  await fetch('https://api.convertkit.com/v3/forms/{form_id}/subscribe', {
    method: 'POST',
    body: JSON.stringify({ email, api_key: process.env.CONVERTKIT_API_KEY })
  })
}
```

**Email Sequences:**
- Welcome email (immediate)
- Onboarding tips (day 1, 3, 7)
- Feature highlights (day 14)
- Re-engagement (day 30 if inactive)

#### 3. Customer Support

**Crisp Chat Integration**
```typescript
// app/layout.tsx
import Script from 'next/script'

<Script id="crisp-widget">
  {`window.$crisp=[];window.CRISP_WEBSITE_ID="${process.env.CRISP_WEBSITE_ID}";`}
</Script>
```

**Automated Responses:**
- FAQ bot for common questions
- Ticket routing based on keywords
- Escalation to human support

#### 4. A/B Testing

**PostHog Integration**
```typescript
// app/layout.tsx
import posthog from 'posthog-js'

if (typeof window !== 'undefined') {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host: 'https://app.posthog.com'
  })
}
```

**Test Variations:**
- Landing page headlines
- CTA button colors/text
- Pricing page layout
- Form field order

---

## API Optimization

### Current Implementation

**OpenAI API Call:**
```typescript
// app/api/generate/route.ts
const completion = await openai.chat.completions.create({
  model: 'gpt-4o',
  messages: [...],
  temperature: 0.8,
  max_tokens: 2000,
})
```

### Optimization Strategies

#### 1. Response Caching
```typescript
// Cache similar requests
const cacheKey = `${jobTitle}-${tone}-${topics}`
const cached = await redis.get(cacheKey)
if (cached) return JSON.parse(cached)
```

#### 2. Request Batching
- Queue multiple requests
- Process in batches
- Reduce API calls

#### 3. Rate Limiting
```typescript
// app/api/generate/route.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 h'), // 10 requests per hour
})

const { success } = await ratelimit.limit(userId)
if (!success) return new Response('Rate limit exceeded', { status: 429 })
```

#### 4. Cost Optimization
- Use GPT-3.5-turbo for simple requests (cheaper)
- Cache common patterns
- Optimize prompt length
- Monitor usage with alerts

---

## Security Implementation

### Current Security

✅ **Environment Variables**: All keys in `.env.local`  
✅ **HTTPS**: Automatic (Vercel)  
✅ **API Routes**: Server-side only  
✅ **Input Validation**: Form validation + API validation

### Additional Security Measures

#### 1. Rate Limiting (API Routes)
```typescript
// Prevent abuse
const rateLimit = {
  '/api/generate': '10 requests/hour',
  '/api/create-checkout': '5 requests/hour',
}
```

#### 2. Input Sanitization
```typescript
// Sanitize user input
import DOMPurify from 'isomorphic-dompurify'

const sanitized = DOMPurify.sanitize(userInput)
```

#### 3. CORS Configuration
```typescript
// next.config.js
const nextConfig = {
  async headers() {
    return [{
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: 'https://linkedin-ghostwriter.ai' }
      ]
    }]
  }
}
```

#### 4. API Key Rotation
- Rotate OpenAI keys monthly
- Use separate keys for dev/prod
- Monitor for unauthorized usage

---

## Monitoring & Observability

### Current Monitoring

- **Vercel Analytics**: Basic page views
- **Error Tracking**: Console logs

### Recommended Additions

#### 1. Error Tracking
**Sentry Integration**
```typescript
// sentry.client.config.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
})
```

#### 2. Performance Monitoring
**Vercel Speed Insights**
- Automatic (built into Vercel)
- Core Web Vitals tracking
- Real User Monitoring (RUM)

#### 3. Uptime Monitoring
**UptimeRobot/Pingdom**
- Check every 5 minutes
- Alert on downtime
- Status page integration

#### 4. API Monitoring
**OpenAI Usage Dashboard**
- Track token usage
- Cost monitoring
- Set spending alerts

---

## Database Strategy (Future)

### When to Add Database

**Triggers:**
- User accounts needed
- Post history/saving
- Analytics storage
- Subscription management

### Recommended Stack

**Option 1: Vercel Postgres**
- Native integration
- Serverless
- Auto-scaling
- **Cost**: $0-20/month (starter)

**Option 2: Supabase**
- PostgreSQL + Auth
- Real-time features
- **Cost**: $0-25/month (free tier)

**Option 3: PlanetScale**
- MySQL (compatible)
- Branching
- **Cost**: $0-29/month (free tier)

### Schema Design (Future)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  stripe_customer_id VARCHAR(255),
  created_at TIMESTAMP,
  subscription_status VARCHAR(50)
);

-- Posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  content TEXT,
  generated_at TIMESTAMP,
  copied BOOLEAN DEFAULT FALSE
);

-- Analytics table
CREATE TABLE analytics (
  id UUID PRIMARY KEY,
  event_type VARCHAR(50),
  user_id UUID,
  metadata JSONB,
  created_at TIMESTAMP
);
```

---

## Cost Projections

### Current Monthly Costs

| Service | Cost | Notes |
|---------|------|-------|
| Vercel Hosting | $0-20 | Free tier, then Pro ($20) |
| OpenAI API | $200-500 | Usage-based (1,000 users) |
| Stripe Fees | 2.9% + $0.30 | Per transaction |
| Domain | $12/year | ~$1/month |
| **Total** | **$220-540/month** | At 1,000 users |

### Scaling Costs

**At 5,000 users:**
- Vercel: $20/month
- OpenAI: $1,000-2,000/month
- Stripe: 2.9% of revenue
- Analytics: $50/month
- **Total: $1,070-2,070/month + Stripe fees**

**At 10,000 users:**
- Vercel: $20/month
- OpenAI: $2,000-4,000/month
- Database: $20/month
- Analytics: $100/month
- **Total: $2,140-4,140/month + Stripe fees**

---

## Performance Targets

### Current Performance

- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s
- **API Response Time**: 5-15s (OpenAI dependent)
- **Uptime**: 99.9%+ (Vercel SLA)

### Optimization Goals

- **Page Load**: < 1s (static pages)
- **API Response**: < 10s (with caching)
- **Uptime**: 99.99%
- **Core Web Vitals**: All "Good"

---

## Deployment Strategy

### Current Setup

1. **GitHub Repository** → Push code
2. **Vercel Integration** → Auto-deploy on push
3. **Environment Variables** → Set in Vercel dashboard
4. **Domain** → Configured in Vercel

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Install dependencies
        run: npm install
      - name: Build
        run: npm run build
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
```

### Deployment Checklist

- [ ] All tests passing
- [ ] Environment variables set
- [ ] Domain configured
- [ ] SSL certificate active
- [ ] Analytics tracking
- [ ] Error monitoring
- [ ] Performance monitoring

---

## Backup & Disaster Recovery

### Current State

- **Code**: GitHub (version control)
- **Environment**: Vercel (auto-backups)
- **Data**: None (stateless)

### Future Recommendations

- **Database Backups**: Daily automated backups
- **Code Backups**: GitHub (already done)
- **Configuration**: Document all env vars
- **Disaster Plan**: Document recovery procedures

---

## Technical Debt & Future Improvements

### Known Limitations

1. **No User Accounts**: Stateless design limits features
2. **No Post History**: Users can't save/revisit posts
3. **No Analytics Dashboard**: Users can't see usage stats
4. **Limited Customization**: Fixed prompt structure

### Future Enhancements

1. **User Accounts**: Save posts, history, preferences
2. **Templates**: Pre-built post templates
3. **Scheduling**: Integrate with LinkedIn API
4. **Analytics**: User dashboard with metrics
5. **Team Plans**: Multi-user subscriptions
6. **API Access**: For power users/enterprise

---

## Maintenance Plan

### Weekly Tasks

- [ ] Monitor error logs
- [ ] Check API usage/costs
- [ ] Review analytics
- [ ] Test critical paths
- [ ] Update dependencies (security)

### Monthly Tasks

- [ ] Performance audit
- [ ] Cost optimization review
- [ ] Security updates
- [ ] Feature planning
- [ ] User feedback review

### Quarterly Tasks

- [ ] Architecture review
- [ ] Scalability assessment
- [ ] Technology updates
- [ ] Competitive analysis
- [ ] Roadmap planning

---

**Document Version**: 1.0  
**Last Updated**: Initial Build  
**Next Review**: End of Week 1

