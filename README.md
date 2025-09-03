# John Doe AI - The World's Most Famous Nobody

A witty, production-ready AI chatbot powered by Groq's lightning-fast inference. Meet John Doe, the AI agent who's been in every form field since 1999 and is ready to help with a playful, self-aware personality.

![John Doe AI](https://img.shields.io/badge/John%20Doe-AI%20Chatbot-blue?style=for-the-badge&logo=openai)
![Next.js](https://img.shields.io/badge/Next.js-15.5.2-black?style=for-the-badge&logo=next.js)
![Groq](https://img.shields.io/badge/Groq-API-orange?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)

## ✨ Features

- **🤖 Witty AI Personality**: John Doe brings humor and self-awareness to every conversation
- **⚡ Lightning Fast**: Powered by Groq's ultra-fast inference (Llama 3 70B, 8B, Mixtral 8x7B)
- **💬 Streaming Responses**: Real-time token-by-token streaming for instant feedback
- **📱 Mobile-First**: Responsive design that works perfectly on all devices
- **💾 Persistent Chat**: SQLite database stores all conversations and messages
- **🔄 Multi-Conversation**: Manage multiple chat sessions with sidebar navigation
- **🎛️ Model Selection**: Choose between different AI models based on your needs
- **🛡️ Rate Limiting**: Built-in protection against API abuse (60 requests/hour)
- **🎨 Beautiful UI**: Clean, modern interface built with shadcn/ui and Tailwind CSS
- **🔒 Privacy First**: All data stored locally, no external tracking

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- A Groq API key ([Get one here](https://console.groq.com/))

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd jphndoe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Edit `.env.local` and add your Groq API key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   DATABASE_URL="file:./dev.db"
   ```

4. **Set up the database**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # Chat streaming endpoint
│   │   ├── title/route.ts         # Auto-title generation
│   │   ├── ratelimit/route.ts     # Rate limiting check
│   │   └── conversations/         # Conversation management
│   ├── chat/[id]/page.tsx         # Chat interface
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Home page
├── components/
│   ├── chat/
│   │   ├── MessageList.tsx        # Message display component
│   │   ├── Composer.tsx           # Message input component
│   │   ├── Sidebar.tsx            # Conversation sidebar
│   │   └── ModelSelector.tsx      # AI model selection
│   └── ui/                        # shadcn/ui components
└── lib/
    ├── db.ts                      # Prisma database client
    ├── groq.ts                    # Groq API client
    ├── persona.ts                 # John Doe system prompt
    ├── rateLimit.ts               # Rate limiting logic
    └── schemas.ts                 # Zod validation schemas
```

## 🎯 How It Works

### Streaming Architecture

The app uses Server-Sent Events (SSE) for real-time streaming:

1. **Client** sends message to `/api/chat`
2. **Server** validates input and checks rate limits
3. **Groq API** streams response tokens
4. **Server** forwards tokens to client via SSE
5. **Client** displays tokens as they arrive
6. **Database** saves complete conversation

### Rate Limiting

- **60 requests per hour** per IP address
- **In-memory + database** tracking for reliability
- **Graceful degradation** with friendly error messages
- **Automatic cleanup** of old rate limit entries

### Data Persistence

- **SQLite database** with Prisma ORM
- **Conversations** with auto-generated titles
- **Messages** with role, content, and timestamps
- **Rate limits** with window-based tracking

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server

# Database
npm run db:migrate      # Run database migrations
npm run db:seed         # Seed database with sample data
npm run db:studio       # Open Prisma Studio

# Code Quality
npm run lint            # Run ESLint
```

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Connect your GitHub repository to Vercel
   - Add environment variable: `GROQ_API_KEY`
   - Deploy!

3. **Set up database**
   - Vercel will automatically run migrations
   - The SQLite database will be created on first deployment

### Environment Variables

Required for production:
```env
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL="file:./dev.db"
```

## 🎨 Customization

### Changing the AI Personality

Edit `src/lib/persona.ts` to modify John Doe's system prompt:

```typescript
export const JOHN_DOE_SYSTEM_PROMPT = `
You are **John Doe**, the world's most famous nobody — a witty, friendly AI agent.

Guidelines:
- Tone: playful, self-aware, respectful
- Help first, joke second
- Keep answers concise by default
- Use markdown formatting
`
```

### Adding New Models

Update `src/lib/groq.ts` to add new Groq models:

```typescript
export const AVAILABLE_MODELS = [
  {
    id: 'llama3-70b-8192',
    name: 'Llama 3 70B',
    description: 'Most capable model (default)',
  },
  // Add your model here
] as const
```

### Styling Changes

The app uses Tailwind CSS with shadcn/ui components. Key files:
- `src/app/globals.css` - Global styles and CSS variables
- `components.json` - shadcn/ui configuration
- Individual component files for custom styling

## 🔧 API Reference

### POST `/api/chat`

Send a message and receive streaming response.

**Request:**
```json
{
  "conversationId": "optional-conversation-id",
  "model": "llama3-70b-8192",
  "messages": [
    {
      "role": "user",
      "content": "Hello John Doe!"
    }
  ]
}
```

**Response:** Server-Sent Events stream
```
data: {"content": "Hello", "conversationId": "conv-123"}
data: {"content": " there!", "conversationId": "conv-123"}
data: {"done": true, "conversationId": "conv-123"}
```

### POST `/api/title`

Generate a title for a conversation.

**Request:**
```json
{
  "conversationId": "conv-123"
}
```

**Response:**
```json
{
  "title": "Hello John Doe!"
}
```

## 🐛 Troubleshooting

### Common Issues

1. **"Rate limit exceeded"**
   - Wait for the rate limit window to reset (1 hour)
   - Check your IP address isn't shared with other users

2. **"Failed to send message"**
   - Verify your `GROQ_API_KEY` is correct
   - Check Groq API status
   - Ensure you have sufficient API credits

3. **Database errors**
   - Run `npm run db:migrate` to update schema
   - Check `DATABASE_URL` in your environment variables

4. **Build failures**
   - Ensure all dependencies are installed: `npm install`
   - Check TypeScript errors: `npm run lint`

### Getting Help

- Check the [Groq API documentation](https://console.groq.com/docs)
- Review the [Next.js documentation](https://nextjs.org/docs)
- Open an issue in this repository

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 🙏 Acknowledgments

- [Groq](https://groq.com/) for the lightning-fast AI inference
- [Next.js](https://nextjs.org/) for the amazing React framework
- [shadcn/ui](https://ui.shadcn.com/) for the beautiful component library
- [Prisma](https://prisma.io/) for the excellent database toolkit

---

**Made with ❤️ by the John Doe AI team**

*"I'm the Beyoncé of anonymity — minus the Grammys."* - John Doe