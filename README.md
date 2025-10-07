# cf_ai_project - AI Task Assistant

An intelligent AI-powered task assistant built entirely on Cloudflare's infrastructure, featuring conversational AI, persistent memory, and complex task orchestration.

## 🌟 Features

This application demonstrates all key components required for a production-ready AI application on Cloudflare:

### ✅ LLM Integration
- **Workers AI** with **Llama 3.3 70B Instruct** model
- Fast inference at the edge with sub-second response times
- Context-aware conversations with conversation history

### ✅ Workflow Coordination
- **Cloudflare Workflows** for multi-step task orchestration
- Automatic task breakdown and execution planning
- Reliable execution with built-in retry logic

### ✅ User Interface
- **Cloudflare Pages** with responsive chat interface
- Real-time message streaming
- Clean, modern UI with animations
- Session-based conversations

### ✅ Memory & State Management
- **Durable Objects** for persistent conversation storage
- Session-based memory that survives across requests
- Conversation history retrieval and management

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                 Cloudflare Pages                     │
│              (Chat UI - Frontend)                    │
└─────────────────┬───────────────────────────────────┘
                  │
                  │ HTTPS
                  ▼
┌─────────────────────────────────────────────────────┐
│              Cloudflare Workers                      │
│                 (API Router)                         │
└───┬─────────────┬───────────────────┬───────────────┘
    │             │                   │
    │             │                   │
    ▼             ▼                   ▼
┌────────┐  ┌──────────┐      ┌──────────────┐
│Workers │  │ Durable  │      │  Workflows   │
│   AI   │  │ Objects  │      │  (Complex    │
│(Llama  │  │(Session  │      │   Tasks)     │
│  3.3)  │  │ Memory)  │      │              │
└────────┘  └──────────┘      └──────────────┘
```

## 📋 Prerequisites

Before you begin, ensure you have:

1. **Node.js** (v18 or higher)
2. **npm** or **yarn**
3. **Cloudflare Account** (free tier works!)
4. **Wrangler CLI** (will be installed with dependencies)

## 🚀 Quick Start

### 1. Clone or Download Repository

```bash
cd cf_ai_project
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Authenticate with Cloudflare

```bash
npx wrangler login
```

This will open your browser to authenticate with your Cloudflare account.

### 4. Local Development

Start the development server:

```bash
npm run dev
```

This will start:
- Workers API at `http://localhost:8787`
- Auto-reload on file changes

Open another terminal and start the Pages dev server:

```bash
npm run pages:dev
```

This will start:
- Frontend at `http://localhost:8788`

### 5. Test the Application

1. Open your browser to `http://localhost:8788`
2. You should see the AI Task Assistant interface
3. Try sending messages like:
   - "Hello, who are you?"
   - "Help me plan a project"
   - "What can you do?"

## 🌐 Deployment

### Deploy Workers & Durable Objects

```bash
npm run deploy
```

This deploys:
- The Worker with API endpoints
- Durable Objects for session storage
- Workflows for task orchestration

### Deploy Pages (Frontend)

```bash
npm run pages:deploy
```

Or deploy via Cloudflare Dashboard:

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Select **Pages** → **Create a project**
3. Connect your Git repository or upload the `public` folder
4. Set build settings:
   - Build command: (none needed)
   - Build output directory: `public`
5. Deploy!

### Update Frontend API URL

After deploying the Worker, update the API URL in `public/app.js`:

```javascript
this.API_URL = 'https://your-worker.your-subdomain.workers.dev';
```

Or if you're using a custom domain, use that URL instead.

## 📁 Project Structure

```
cf_ai_project/
├── src/
│   ├── index.ts         # Main Worker with API routes
│   ├── session.ts       # Durable Objects for memory
│   ├── workflow.ts      # Cloudflare Workflows for tasks
│   └── types.ts         # TypeScript type definitions
├── public/
│   ├── index.html       # Chat interface UI
│   └── app.js          # Frontend application logic
├── package.json         # Dependencies and scripts
├── wrangler.toml       # Cloudflare Worker configuration
├── tsconfig.json       # TypeScript configuration
├── README.md           # This file
└── DEPLOYMENT.md       # Deployment guide
```

## 🔌 API Endpoints

### `POST /api/chat`
Send a chat message to the AI assistant.

**Request:**
```json
{
  "sessionId": "session_123",
  "message": "Hello, how are you?"
}
```

**Response:**
```json
{
  "response": "I'm doing great! How can I help you today?",
  "sessionId": "session_123"
}
```

### `POST /api/task`
Submit a complex task for workflow processing.

**Request:**
```json
{
  "sessionId": "session_123",
  "task": "Plan a project timeline for building a mobile app",
  "context": "Team of 3 developers, 3-month deadline"
}
```

**Response:**
```json
{
  "success": true,
  "workflowId": "workflow_xyz",
  "message": "Task workflow started...",
  "sessionId": "session_123"
}
```

### `GET /api/session/history?sessionId=xxx`
Retrieve conversation history for a session.

**Response:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "Hello",
      "timestamp": 1234567890
    },
    {
      "role": "assistant",
      "content": "Hi! How can I help?",
      "timestamp": 1234567891
    }
  ],
  "sessionId": "session_123",
  "lastActivity": 1234567891
}
```

### `POST /api/session/clear`
Clear conversation history for a session.

**Request:**
```json
{
  "sessionId": "session_123"
}
```

**Response:**
```json
{
  "success": true,
  "cleared": true
}
```

### `GET /api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": 1234567890,
  "services": {
    "ai": "available",
    "durableObjects": "available",
    "workflows": "available"
  }
}
```

## 🧪 Testing

### Test Chat Functionality

```bash
# With worker running locally (npm run dev)
curl -X POST http://localhost:8787/api/chat \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"test_123","message":"Hello!"}'
```

### Test Health Check

```bash
curl http://localhost:8787/api/health
```

## 🔧 Configuration

### Workers AI Model

The project uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. To change models, edit `src/index.ts` and `src/workflow.ts`:

```typescript
await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
  // Change to another model like:
  // '@cf/meta/llama-3.1-8b-instruct'
  // '@cf/meta/llama-3-8b-instruct'
  messages: [...],
  max_tokens: 1024
});
```

### Conversation History Limit

In `src/index.ts`, the chat handler keeps the last 5 messages for context:

```typescript
...historyData.messages.slice(-5).map(m => ({ role: m.role, content: m.content }))
```

Adjust the `-5` value to keep more or fewer messages in context.

## 🐛 Troubleshooting

### Issue: "Cannot find name 'Ai'" TypeScript errors

**Solution:** These are expected TypeScript errors during development. The types are provided by Cloudflare at runtime. The code will work correctly when deployed or run with `wrangler dev`.

### Issue: CORS errors when testing locally

**Solution:** Make sure you're using the correct ports:
- Worker: `http://localhost:8787`
- Pages: `http://localhost:8788`

The frontend automatically detects localhost and uses the correct API URL.

### Issue: "Durable Object not found"

**Solution:** Ensure you've deployed the Worker with:
```bash
npm run deploy
```

Durable Objects need to be published before they work.

### Issue: Workflows not executing

**Solution:** Workflows are a newer feature. Make sure:
1. You're using the latest version of Wrangler: `npm install -g wrangler@latest`
2. Your account has access to Workflows (check Cloudflare Dashboard)
3. The workflow migrations are properly configured in `wrangler.toml`

## 📚 Learn More

- [Cloudflare Workers AI Documentation](https://developers.cloudflare.com/workers-ai/)
- [Durable Objects Guide](https://developers.cloudflare.com/durable-objects/)
- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/)
- [Cloudflare Pages](https://developers.cloudflare.com/pages/)
- [Workers AI Models](https://developers.cloudflare.com/workers-ai/models/)

## 📝 License

MIT License - Feel free to use this project as a starting point for your own AI applications!

## 🤝 Contributing

This is a demonstration project for Cloudflare's AI capabilities. Feel free to fork and build upon it!

## 🎯 Technical Features Checklist

- ✅ **LLM Integration**: Workers AI with Llama 3.3 70B Instruct
- ✅ **Workflow/Coordination**: Cloudflare Workflows for multi-step tasks
- ✅ **User Input**: Chat interface via Cloudflare Pages
- ✅ **Memory/State**: Durable Objects for conversation persistence
- ✅ **Repository Naming**: Prefixed with `cf_ai_`
- ✅ **Documentation**: Comprehensive README.md with running instructions
- ✅ **Production Ready**: Clean architecture and error handling

## 🚀 Live Demo

After deployment, your application will be available at:
- **Worker API**: `https://cf-ai-project.your-subdomain.workers.dev`
- **Frontend**: `https://your-pages-url.pages.dev`

---

**Built with ❤️ on Cloudflare's Edge Network**
