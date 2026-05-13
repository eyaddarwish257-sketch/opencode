# SupportAI - AI Customer Support Platform

> A production-ready AI-powered customer support SaaS platform built with Next.js, Supabase, and OpenRouter AI.

## Features

### 🤖 AI-Powered Support
- Real-time AI responses with streaming
- Natural language understanding
- Context-aware conversations
- Multi-language support (English, Arabic, Spanish, French, German)
- Customizable AI personality
- Business knowledge integration

### 💬 Multi-Platform Architecture
- **Web Chat Widget** - Embeddable on any website
- **WhatsApp Ready** - Architecture ready for WhatsApp Business API
- **Telegram Ready** - Architecture ready for Telegram bots
- **Instagram Ready** - Architecture ready for Instagram messaging
- **Messenger Ready** - Architecture ready for Facebook Messenger
- **Email Support** - Forward support emails

### 📚 Knowledge Base
- Document management (PDF, DOC, TXT, Markdown)
- FAQ management with usage analytics
- AI training center
- Semantic search architecture (vector-ready)
- Automatic context injection

### 📊 Analytics Dashboard
- Real-time conversation metrics
- AI performance tracking
- Customer satisfaction scores
- Platform distribution analysis
- Top FAQs and trends
- Daily/weekly/monthly reports

### 👥 Team Collaboration
- Role-based access (Owner, Admin, Member)
- Team invitations
- Human takeover mode
- Agent assignment
- Activity tracking

### 🔧 Settings & Customization
- AI model selection (GPT-4o, Claude, Llama, etc.)
- Temperature and token control
- System prompt customization
- Brand colors and name
- Notification preferences
- Platform integrations

### 🔒 Enterprise Features
- Row Level Security (RLS)
- JWT authentication
- Rate limiting ready
- Webhook architecture (n8n-compatible)
- Audit logging
- SOC 2 compliant architecture

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React 18, TypeScript |
| **Styling** | Tailwind CSS, Framer Motion |
| **UI Library** | Shadcn/UI (Radix-based) |
| **State** | Zustand, TanStack Query |
| **Backend** | Next.js API Routes |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth (JWT) |
| **AI** | OpenRouter API (GPT-4o, Claude, Llama) |
| **Charts** | Recharts |
| **Forms** | React Hook Form + Zod |
| **Deployment** | Vercel, Docker |

## Project Structure

```
ai-customer-support/
├── database/
│   ├── schema.sql           # Complete database schema
│   ├── seed.sql             # Development seed data
│   └── migrations/          # Database migrations
├── public/
│   ├── widget.js            # Embeddable chat widget script
│   └── images/              # Static assets
├── src/
│   ├── app/
│   │   ├── (auth)/          # Login/Signup pages
│   │   ├── api/             # API routes
│   │   ├── dashboard/       # Dashboard pages
│   │   ├── auth/            # Auth callback
│   │   ├── widget/          # Chat widget page
│   │   ├── layout.tsx       # Root layout
│   │   └── page.tsx         # Landing page
│   ├── components/
│   │   ├── ui/              # Shadcn/UI components
│   │   ├── chat/            # Chat components
│   │   ├── dashboard/       # Dashboard components
│   │   ├── layout/          # Layout components
│   │   └── landing/         # Landing page components
│   ├── hooks/               # Custom React hooks
│   ├── lib/
│   │   ├── ai/              # AI integration (OpenRouter)
│   │   ├── supabase/        # Supabase client
│   │   └── utils/           # Utility functions
│   ├── providers/           # React providers
│   ├── types/               # TypeScript types
│   └── middleware.ts        # Next.js middleware
├── scripts/
│   └── setup.mjs            # Setup wizard
├── Dockerfile               # Docker configuration
├── docker-compose.yml       # Docker Compose
├── vercel.json              # Vercel configuration
└── .env.example             # Environment variables
```

## Quick Start

### Prerequisites

- Node.js 20+
- npm 9+
- Supabase account (free tier works)
- OpenRouter API key

### 1. Clone & Install

```bash
git clone <repo-url>
cd ai-customer-support
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required environment variables:
```
NEXT_PUBLIC_SUPABASE_URL=       # https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # Your Supabase anon key
SUPABASE_SERVICE_ROLE_KEY=       # Your Supabase service role key
OPENROUTER_API_KEY=              # sk-or-v1-your-key
```

### 3. Database Setup

1. Go to your Supabase project dashboard
2. Open the SQL Editor
3. Copy the contents of `database/schema.sql`
4. Run the SQL (this creates all tables, triggers, and RLS policies)
5. (Optional) Run `database/seed.sql` for sample data

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
npm run build
npm run start
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

```bash
npx vercel deploy --prod
```

### Docker

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build manually
docker build -t supportai .
docker run -p 3000:3000 --env-file .env supportai
```

## API Reference

### Chat API
```http
POST /api/chat
Content-Type: application/json
Authorization: Bearer <token>

{
  "conversationId": "uuid",      // Optional: continue conversation
  "message": "How do I reset my password?",
  "stream": false                // Enable streaming responses
}
```

### Conversations API
```http
GET /api/conversations?status=active&limit=50&page=1
POST /api/conversations
GET /api/conversations/:id
PATCH /api/conversations/:id
```

### Knowledge Base API
```http
GET /api/knowledge?type=documents
GET /api/knowledge?type=faqs
POST /api/knowledge
```

### Web Widget API
```http
POST /api/widget
Content-Type: application/json

{
  "teamId": "uuid",
  "message": "Hello!",
  "customerEmail": "user@example.com",
  "customerName": "John Doe"
}
```

### Webhook API (n8n-ready)
```http
POST /api/webhooks
Content-Type: application/json
x-webhook-secret: your-webhook-secret

{
  "event": "message.incoming",
  "data": {
    "message": "Help!",
    "customer_name": "John",
    "platform": "whatsapp"
  }
}
```

## Embedding the Chat Widget

Add this to any website:

```html
<script
  src="https://your-app.vercel.app/widget.js"
  data-team-id="YOUR_TEAM_ID"
  async
></script>
```

Or use the JavaScript API:

```html
<script src="https://your-app.vercel.app/widget.js"></script>
<script>
  SupportAI.init({
    teamId: 'YOUR_TEAM_ID',
    widgetUrl: 'https://your-app.vercel.app/widget',
  })
</script>
```

## Multi-Platform Integration Guide

### Architecture
```
WhatsApp/Telegram/Instagram/Messenger
              ↓
        Webhook API → AI Processing → Response
              ↓
        n8n / Custom Middleware
              ↓
        Platform API (send message)
```

Each platform integration follows the same pattern:
1. Platform sends webhook to `/api/webhooks`
2. AI processes the message
3. Response sent back via platform API
4. Conversation stored in database

## AI System Architecture

### Context Pipeline
```
User Message
    ↓
Conversation History (last 50 messages)
    ↓
Knowledge Base Retrieval (semantic search ready)
    ↓
FAQ Matching (top 10 relevant FAQs)
    ↓
AI Settings (model, temperature, personality)
    ↓
OpenRouter API → GPT-4o / Claude / Llama
    ↓
Response → Saved to Database → Streamed to User
```

### Memory System
- **Short-term**: Last 50 messages in conversation
- **Long-term**: AI memory table for facts and preferences
- **Business Knowledge**: Documents and FAQs

## Security

- JWT authentication via Supabase
- Row Level Security on all tables
- API route protection with middleware
- CORS configured for widget embedding
- Rate limiting ready
- Input validation on all endpoints
- Environment variables for secrets

## Database Schema

16 tables with full RLS policies:

| Table | Purpose |
|-------|---------|
| `profiles` | User profiles and roles |
| `teams` | Team/organization management |
| `ai_settings` | AI model configuration |
| `conversations` | Customer conversations |
| `messages` | Chat messages |
| `ai_memory` | Long-term AI memory |
| `knowledge_documents` | Business knowledge |
| `faqs` | Frequently asked questions |
| `customers` | Customer profiles |
| `analytics_events` | Event tracking |
| `daily_stats` | Aggregated statistics |
| `subscriptions` | Plan management |
| `webhook_endpoints` | Webhook configuration |
| `team_invitations` | Team invite management |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role key |
| `OPENROUTER_API_KEY` | ✅ | OpenRouter API key |
| `OPENROUTER_MODEL` | ❌ | AI model (default: gpt-4o-mini) |
| `NEXT_PUBLIC_APP_URL` | ❌ | App URL (default: localhost:3000) |
| `NEXT_PUBLIC_APP_NAME` | ❌ | App name (default: SupportAI) |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - see LICENSE file for details.

## Support

- Email: support@supportai.com
- Issues: GitHub Issues
- Documentation: README.md
