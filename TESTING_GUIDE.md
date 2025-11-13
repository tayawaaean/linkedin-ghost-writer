# LinkedIn Ghostwriter MVP - Testing Guide

## Quick Start Testing

### 1. Local Development Setup

```bash
# Navigate to project directory
cd "C:\Users\tayaw\Desktop\Projects\Accelerated MVP"

# Install dependencies (if not already done)
npm install

# Create environment file
# Copy env.example to .env.local and fill in your keys
```

### 2. Set Up Environment Variables

Create `.env.local` file with:

```env
OPENAI_API_KEY=sk-your-openai-key-here
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
STRIPE_PRICE_ID=price_your-stripe-price-id
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

**Getting Test Keys:**

- **OpenAI**: https://platform.openai.com/api-keys
  - Create account → API Keys → Create new secret key
  - Copy the key (starts with `sk-`)

- **Stripe**: https://dashboard.stripe.com/test/apikeys
  - Use test mode
  - Copy Secret key (starts with `sk_test_`)
  - Create a product: Products → Add product → $29/month recurring
  - Copy the Price ID (starts with `price_`)

### 3. Start Development Server

```bash
npm run dev
```

Open browser: http://localhost:3000

---

## Testing Checklist

### ✅ Landing Page (`/`)

**Visual Tests:**
- [ ] Page loads without errors
- [ ] Dark theme displays correctly (black background)
- [ ] Purple accents are visible
- [ ] All text is readable (white/gray text)
- [ ] Responsive on mobile (resize browser)
- [ ] All sections render properly:
  - Hero section with badge
  - Feature cards
  - "How it works" section
  - Final CTA section

**Functional Tests:**
- [ ] "Start Free Trial" button links to `/pricing`
- [ ] "Subscribe for $29/mo" button links to `/pricing`
- [ ] "Get Started Now" button links to `/pricing`
- [ ] All links work correctly

**Test on:**
- Desktop (1920x1080)
- Tablet (768px width)
- Mobile (375px width)

---

### ✅ Pricing Page (`/pricing`)

**Visual Tests:**
- [ ] Page loads correctly
- [ ] Dark theme matches landing page
- [ ] Pricing card displays $29/month
- [ ] Feature list shows all 4 items with checkmarks
- [ ] Button is visible and styled correctly

**Functional Tests:**
- [ ] Click "Subscribe for $29/month" button
- [ ] Should redirect to Stripe Checkout (if keys configured)
- [ ] "Back to home" link works

**Stripe Test Mode:**
Use these test card numbers:
- **Card**: `4242 4242 4242 4242`
- **Expiry**: Any future date (e.g., 12/25)
- **CVC**: Any 3 digits (e.g., 123)
- **ZIP**: Any 5 digits (e.g., 12345)

**If Stripe not configured:**
- [ ] Error message displays: "Stripe secret key not configured"
- [ ] Error is user-friendly (red background, readable text)

---

### ✅ App Page (`/app`)

**Visual Tests:**
- [ ] Form loads correctly
- [ ] All input fields are visible:
  - Name
  - Job Title
  - Audience or Target Market
  - Tone (dropdown)
  - Topics or Goals (textarea)
- [ ] Dark theme matches other pages
- [ ] Form has proper spacing and styling

**Form Validation Tests:**
- [ ] Try submitting empty form → Should show browser validation
- [ ] Fill in all fields → Submit button should work
- [ ] Dropdown has 4 options: Professional, Friendly, Witty, Humble

**API Integration Tests:**

1. **Fill form with test data:**
   ```
   Name: John Doe
   Job Title: Senior Software Engineer
   Audience: Tech professionals, startup founders
   Tone: Professional
   Topics: Share insights about AI in software development, build thought leadership
   ```

2. **Click "Generate Posts"**
   - [ ] Loading spinner appears
   - [ ] "Generating Posts..." text shows
   - [ ] Button is disabled during loading

3. **Success Case (OpenAI configured):**
   - [ ] 5 posts are generated
   - [ ] Each post has a "Copy" button
   - [ ] Posts are displayed in cards with purple left border
   - [ ] Text is readable (gray-300 on dark background)

4. **Copy Functionality:**
   - [ ] Click "Copy" on any post
   - [ ] Alert shows "Post copied to clipboard!"
   - [ ] Paste in notepad → Post text is there

5. **Error Case (OpenAI not configured):**
   - [ ] Error message displays
   - [ ] Error is user-friendly
   - [ ] Form can be resubmitted after error

**If OpenAI not configured:**
- Error: "OpenAI API key not configured" or "Failed to generate posts"

---

### ✅ API Endpoints Testing

#### Test `/api/generate` (POST)

**Using Browser DevTools:**

1. Open browser console (F12)
2. Go to `/app` page
3. Fill form and submit
4. Check Network tab:
   - [ ] Request to `/api/generate` appears
   - [ ] Status: 200 (success) or 500 (error)
   - [ ] Response contains `posts` array with 5 items

**Using cURL (PowerShell):**

```powershell
# Test with valid data
$body = @{
    name = "John Doe"
    jobTitle = "Senior Software Engineer"
    audience = "Tech professionals"
    tone = "professional"
    topics = "AI in software development"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/generate" -Method POST -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "posts": [
    {"id": 1, "text": "..."},
    {"id": 2, "text": "..."},
    {"id": 3, "text": "..."},
    {"id": 4, "text": "..."},
    {"id": 5, "text": "..."}
  ]
}
```

**Test Error Cases:**
- [ ] Missing fields → Returns 400 error
- [ ] Invalid OpenAI key → Returns 500 error
- [ ] Network error → Returns 500 error

---

#### Test `/api/create-checkout` (POST)

**Using Browser DevTools:**

1. Go to `/pricing` page
2. Open Network tab (F12)
3. Click "Subscribe for $29/month"
4. Check Network tab:
   - [ ] Request to `/api/create-checkout` appears
   - [ ] Response contains `url` field
   - [ ] Redirects to Stripe Checkout

**Using cURL (PowerShell):**

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/create-checkout" -Method POST -ContentType "application/json"
```

**Expected Response:**
```json
{
  "url": "https://checkout.stripe.com/c/pay/..."
}
```

**Test Error Cases:**
- [ ] Missing Stripe key → Returns 500 error
- [ ] Missing Price ID → Returns 500 error
- [ ] Invalid keys → Returns 500 error

---

## End-to-End User Flow Test

### Complete Flow Test:

1. **Landing Page**
   - [ ] Visit `http://localhost:3000`
   - [ ] See professional landing page
   - [ ] Click "Start Free Trial"

2. **Pricing Page**
   - [ ] See pricing information
   - [ ] Click "Subscribe for $29/month"
   - [ ] Redirected to Stripe Checkout
   - [ ] Use test card: `4242 4242 4242 4242`
   - [ ] Complete checkout
   - [ ] Redirected back to `/app?session_id=...`

3. **App Page**
   - [ ] Form is visible
   - [ ] Fill in all fields:
     ```
     Name: Sarah Chen
     Job Title: Product Manager
     Audience: Tech professionals, startup founders
     Tone: Professional
     Topics: Building products, leadership insights, team management
     ```
   - [ ] Click "Generate Posts"
   - [ ] Wait for generation (5-15 seconds)
   - [ ] See 5 generated posts
   - [ ] Click "Copy" on first post
   - [ ] Verify post copied to clipboard
   - [ ] Test all 5 posts

---

## Performance Testing

### Load Times:
- [ ] Landing page loads in < 2 seconds
- [ ] Pricing page loads in < 2 seconds
- [ ] App page loads in < 2 seconds
- [ ] API responses in < 15 seconds (OpenAI can be slow)

### Mobile Testing:
- [ ] Test on iPhone (Safari)
- [ ] Test on Android (Chrome)
- [ ] Test on tablet (iPad)
- [ ] All buttons are tappable
- [ ] Forms are easy to fill on mobile
- [ ] Text is readable

---

## Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

---

## Common Issues & Solutions

### Issue: "OpenAI API key not configured"
**Solution:** Add `OPENAI_API_KEY` to `.env.local` and restart dev server

### Issue: "Stripe secret key not configured"
**Solution:** Add `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` to `.env.local`

### Issue: Posts not generating
**Solution:** 
- Check OpenAI API key is valid
- Check you have credits in OpenAI account
- Check browser console for errors
- Check Network tab for API response

### Issue: Stripe checkout not working
**Solution:**
- Verify Stripe keys are in test mode
- Check Price ID is correct
- Verify `NEXT_PUBLIC_BASE_URL` is set correctly

### Issue: Build errors
**Solution:**
```bash
# Delete node_modules and reinstall
rm -r node_modules
npm install
npm run build
```

---

## Automated Testing (Optional)

### Run Build Test:
```bash
npm run build
```
- [ ] Build completes without errors
- [ ] No TypeScript errors
- [ ] No linting errors

### Run Linter:
```bash
npm run lint
```
- [ ] No linting errors

---

## Production Testing (After Deployment)

### Pre-Launch Checklist:
- [ ] All environment variables set in Vercel
- [ ] Domain `linkedin-ghostwriter.ai` connected
- [ ] Stripe keys switched to live mode (if ready)
- [ ] OpenAI API key is production key
- [ ] Test complete user flow on production
- [ ] Test on mobile devices
- [ ] Test Stripe checkout with real card (small amount)
- [ ] Verify all pages load correctly
- [ ] Check analytics/tracking (if added)

---

## Quick Test Script

Run this in PowerShell to test all endpoints:

```powershell
# Test landing page
Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing

# Test pricing page
Invoke-WebRequest -Uri "http://localhost:3000/pricing" -UseBasicParsing

# Test app page
Invoke-WebRequest -Uri "http://localhost:3000/app" -UseBasicParsing

# Test generate API (requires OpenAI key)
$body = @{
    name = "Test User"
    jobTitle = "Test Job"
    audience = "Test Audience"
    tone = "professional"
    topics = "Test topics"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/generate" -Method POST -Body $body -ContentType "application/json"
```

---

## Testing Checklist Summary

**Must Test:**
- ✅ All pages load
- ✅ Form submission works
- ✅ OpenAI generates posts
- ✅ Stripe checkout works
- ✅ Copy to clipboard works
- ✅ Mobile responsive
- ✅ Error handling works

**Nice to Test:**
- ✅ Multiple browsers
- ✅ Performance metrics
- ✅ Edge cases
- ✅ Accessibility

---

**Ready to test?** Start with `npm run dev` and follow the checklist above!

