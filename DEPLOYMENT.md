# Deployment Guide

## Vercel Deployment (Recommended)

### Step 1: Prepare Your Repository

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial John Doe AI app"
   git push origin main
   ```

### Step 2: Deploy to Vercel

1. **Go to [Vercel](https://vercel.com)**
2. **Sign in** with your GitHub account
3. **Click "New Project"**
4. **Import** your repository
5. **Configure Environment Variables:**
   - `GROQ_API_KEY`: Your Groq API key
   - `DATABASE_URL`: `file:./dev.db` (Vercel will handle this)

### Step 3: Deploy

1. **Click "Deploy"**
2. **Wait** for the build to complete
3. **Visit** your deployed app!

## Environment Variables

### Required for Production

```env
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL="file:./dev.db"
```

### Getting a Groq API Key

1. Visit [console.groq.com](https://console.groq.com/)
2. Sign up for a free account
3. Navigate to API Keys
4. Create a new API key
5. Copy the key to your environment variables

## Database Setup

The SQLite database will be automatically created on first deployment. No additional setup required!

## Custom Domain (Optional)

1. **In Vercel Dashboard:**
   - Go to your project
   - Click "Settings" → "Domains"
   - Add your custom domain
   - Follow DNS configuration instructions

## Monitoring

### Vercel Analytics
- Built-in analytics available in Vercel dashboard
- Monitor performance and usage

### Error Tracking
- Check Vercel function logs for API errors
- Monitor rate limiting and API usage

## Scaling Considerations

### Rate Limiting
- Current limit: 60 requests/hour per IP
- Adjust in `src/lib/rateLimit.ts` if needed

### Database
- SQLite is suitable for small to medium traffic
- Consider PostgreSQL for high-traffic applications

### API Limits
- Groq has usage limits on free tier
- Monitor usage in Groq console
- Upgrade plan if needed

## Troubleshooting

### Build Failures
- Check environment variables are set
- Ensure all dependencies are in package.json
- Review build logs in Vercel dashboard

### Runtime Errors
- Check function logs in Vercel dashboard
- Verify GROQ_API_KEY is correct
- Ensure database migrations ran successfully

### Performance Issues
- Monitor API response times
- Check Groq API status
- Consider upgrading Groq plan

## Security Notes

- Never commit API keys to repository
- Use environment variables for all secrets
- Enable Vercel's security features
- Consider adding authentication for production use

## Backup Strategy

- Vercel automatically backs up your deployments
- Database is ephemeral (consider external database for production)
- Export conversations regularly if needed

---

**Your John Doe AI app is now live! 🎉**
