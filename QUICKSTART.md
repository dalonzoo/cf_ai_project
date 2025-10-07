# Quick Start Guide

Get your AI Task Assistant running in 5 minutes!

## 🚀 Super Quick Start (Local Development)

```powershell
# 1. Install dependencies
npm install

# 2. Login to Cloudflare (opens browser)
npx wrangler login

# 3. Start the Worker (in first terminal)
npm run dev

# 4. Start the Pages frontend (in second terminal - open new PowerShell)
npm run pages:dev
```

Open `http://localhost:8788` in your browser and start chatting! 🎉

## 📋 What Just Happened?

- **Terminal 1** (`npm run dev`): Started your Cloudflare Worker with:
  - ✅ Workers AI (Llama 3.3)
  - ✅ Durable Objects (conversation memory)
  - ✅ Workflows (task orchestration)
  - Running at: `http://localhost:8787`

- **Terminal 2** (`npm run pages:dev`): Started your frontend:
  - ✅ Chat interface
  - ✅ Connected to local Worker
  - Running at: `http://localhost:8788`

## 🧪 Try It Out!

Send these messages in the chat:

1. `Hello, what can you do?`
2. `Help me plan a vacation`
3. `What is Cloudflare?`

Watch the AI respond instantly! 🤖

## ☁️ Deploy to Production (Optional)

```powershell
# Deploy Worker
npm run deploy

# Deploy Pages
npm run pages:deploy
```

Update `public/app.js` with your Worker URL, then redeploy Pages.

Full deployment guide: [DEPLOYMENT.md](DEPLOYMENT.md)

## 📚 Learn More

- [README.md](README.md) - Full documentation
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide

## ❓ Having Issues?

### Worker won't start
```powershell
# Make sure you're logged in
npx wrangler login

# Try again
npm run dev
```

### Pages can't connect to Worker
- Check Terminal 1 shows Worker running at `http://localhost:8787`
- Check Terminal 2 shows Pages running at `http://localhost:8788`
- Check browser console for errors (F12)

### TypeScript errors showing
- These are expected! Cloudflare types are provided at runtime
- The app will work correctly despite IDE warnings

## 🎯 Assignment Checklist

This project includes everything required:

- ✅ **cf_ai_** prefix in repository name
- ✅ **LLM**: Workers AI with Llama 3.3 70B
- ✅ **Workflow**: Cloudflare Workflows for orchestration
- ✅ **User Input**: Chat interface via Pages
- ✅ **Memory**: Durable Objects for conversation state
- ✅ **README.md**: Comprehensive documentation
- ✅ **Running Instructions**: This file + README

## 🎉 You're All Set!

Your AI-powered application is running on Cloudflare's edge network. 

**Next Steps:**
1. Customize the AI system prompts in `src/index.ts`
2. Adjust the UI styling in `public/index.html`
3. Add new features and capabilities
4. Deploy to production when ready

**Need Help?** Check the [full documentation](README.md) or [Cloudflare Docs](https://developers.cloudflare.com/)

---

**Built with Cloudflare Workers AI, Durable Objects, Workflows, and Pages** 🚀
