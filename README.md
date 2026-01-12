# ListingWords - Deploy to Vercel

## Quick Deploy (5 minutes)

### Option A: One-Click Deploy
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Option B: Manual Deploy

#### Step 1: Push to GitHub
```bash
# Initialize git repo
git init
git add .
git commit -m "Initial commit - ListingWords"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/listingwords.git
git push -u origin main
```

#### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repo
4. **Add Environment Variables** (IMPORTANT!):

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key |
| `STRIPE_SECRET_KEY` | Your Stripe secret key |
| `STRIPE_PUBLISHABLE_KEY` | Your Stripe publishable key |

5. Click "Deploy"

#### Step 3: You're Live! 🎉
Your app will be at: `https://listingwords-xxx.vercel.app`

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Going to Production

When ready for real payments:

1. Get live Stripe keys from dashboard.stripe.com
2. Update environment variables in Vercel:
   - `STRIPE_SECRET_KEY` → `sk_live_...`
   - `STRIPE_PUBLISHABLE_KEY` → `pk_live_...`
3. Redeploy

---

## Project Structure

```
listingwords-vercel/
├── app/
│   ├── api/
│   │   ├── generate/route.js      # Claude AI content generation
│   │   └── create-payment-intent/route.js  # Stripe payments
│   ├── globals.css
│   ├── layout.js
│   └── page.js                    # Main UI
├── package.json
├── next.config.js
├── tailwind.config.js
└── vercel.json
```

## Support

Questions? Issues? The app uses:
- **AI**: Claude API (Anthropic)
- **Payments**: Stripe
- **Hosting**: Vercel
- **Framework**: Next.js 14
