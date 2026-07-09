# RMRS Title Brain Stormer

AI-powered YouTube title generator for the **Real Men Real Style** channel.

Generates 10 title variations per prompt — 5 niche-optimized + 5 cross-niche — using Anthropic Claude with the full RMRS framework (CCN, Hide the Vegetables, MrBeast simplicity, Paddy Galloway packaging, Daryl Eves psychology).

## Features

- **10 titles per prompt** — niche + cross-niche variations
- Each title includes: psychological trigger, audience segment, framework, "Why it works"
- **Recent RMRS titles** — fetches live from YouTube API (cached 24h)
- **Avatar profiles** — save/load audience context in SQLite
- One-click copy to clipboard

## Deployment (Coolify)

This app is designed for **Coolify** on AWS Lightsail.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DEEPSEEK_API_KEY` | ✅ Yes | DeepSeek API key (platform.deepseek.com) |
| `DEEPSEEK_MODEL` | ❌ No | Model name, defaults to `deepseek-chat` |
| `DEEPSEEK_BASE_URL` | ❌ No | API base URL, defaults to `https://api.deepseek.com/v1` |
| `YOUTUBE_API_KEY` | ❌ Optional | YouTube Data API v3 key for recent titles |
| `PORT` | ❌ No | Defaults to `3000` |

### Coolify Setup

1. **Git Source**: Connect your GitHub repo (`raulmp5/rmrs-title-brainstormer`)
2. **Build Pack**: `nixpacks` (or `dockerfile` if using the Dockerfile)
3. **Start Command**: `npm start`
4. **Add Environment Variables**: Set `ANTHROPIC_API_KEY` in Coolify dashboard
5. **Deploy** 🚀

### Local Development

```bash
npm install
cp .env.example .env
# Edit .env with your API keys
npm start
# Open http://localhost:3000
```

## Tech Stack

- **Backend**: Node.js, Express, SQLite (better-sqlite3)
- **AI**: DeepSeek V4 Pro
- **Frontend**: Vanilla JS, CSS (no framework)
- **Database**: SQLite (auto-created, no setup needed)
