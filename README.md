# Trend Finder 🔦

**Stay on top of trending topics on social media — all in one place.**

Trend Finder collects and analyzes posts from key influencers, then sends a Slack or Discord notification when it detects new trends or product launches. This has been a complete game-changer for the Firecrawl marketing team by:

- **Saving time** normally spent manually searching social channels
- **Keeping you informed** of relevant, real-time conversations
- **Enabling rapid response** to new opportunities or emerging industry shifts

_Spend less time hunting for trends and more time creating impactful campaigns._

## Watch the Demo & Tutorial video

[![Thumbnail](https://i.ytimg.com/vi/puimQSun92g/hqdefault.jpg)](https://www.youtube.com/watch?v=puimQSun92g)

Learn how to set up Trend Finder and start monitoring trends in this video!

## How it Works

1. **Data Collection** 📥
   - Monitors selected influencers' posts on Twitter/X using the X API (Warning: the X API free plan is rate limited to only monitor 1 X account every 15 min)
   - Monitors websites for new releases and news with Firecrawl's /extract
   - **NEW**: Tracks trending topics from Google Trends (no API key required!)
   - **NEW**: Monitors trending posts from Reddit subreddits (no API key required!)
   - Runs on a scheduled basis using cron jobs

2. **AI Analysis** 🧠
   - Processes collected content through Together AI
   - Identifies emerging trends, releases, and news
   - Analyzes sentiment and relevance

3. **Notification System** 📢
   - When significant trends are detected, sends Slack or Discord notifications based on cron job setup
   - Provides context about the trend and its sources
   - Enables quick response to emerging opportunities

## Features

- 🤖 AI-powered trend analysis using Together AI
- 📱 Social media monitoring (Twitter/X integration)
- 🔍 Website monitoring with Firecrawl
- 🔥 **NEW**: Google Trends integration (track what people are searching for)
- 🎯 **NEW**: Reddit monitoring (track trending discussions in relevant subreddits)
- 💬 Instant Slack or Discord notifications
- ⏱️ Scheduled monitoring using cron jobs

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Python 3.11+ (for Google Trends integration)
- Docker (optional)
- Docker Compose (optional)
- API keys for required services (see Environment Variables)

## Environment Variables

Copy `.env.example` to `.env` and configure the following variables:

```bash
# === AI Analysis (at least one required) ===
# API key from Together AI for trend analysis (https://www.together.ai/)
TOGETHER_API_KEY=your_together_api_key_here

# API key from DeepSeek for trend analysis (https://deepseek.com/)
DEEPSEEK_API_KEY=

# API key from OpenAI for trend analysis (https://openai.com/)
OPENAI_API_KEY=

# === Data Sources ===
# Required if monitoring web pages (https://www.firecrawl.dev/)
FIRECRAWL_API_KEY=your_firecrawl_api_key_here

# Required if monitoring Twitter/X trends (https://developer.x.com/)
X_API_BEARER_TOKEN=your_twitter_api_bearer_token_here

# === Notifications ===
# Notification driver. Supported drivers: "slack", "discord"
NOTIFICATION_DRIVER=discord

# Required (if NOTIFICATION_DRIVER is "slack"): Incoming Webhook URL from Slack
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL

# Required (if NOTIFICATION_DRIVER is "discord"): Incoming Webhook URL from Discord
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/WEBHOOK/URL

# === Google Trends Configuration (NEW) ===
# Enable Google Trends monitoring (no API key required)
ENABLE_GOOGLE_TRENDS=true

# Geographic location for Google Trends (e.g., US, GB, CA, AU)
GOOGLE_TRENDS_GEO=US

# Maximum number of trending topics to fetch from Google Trends
GOOGLE_TRENDS_LIMIT=10

# === Reddit Configuration (NEW) ===
# Enable Reddit monitoring (no API key required for public endpoints)
ENABLE_REDDIT=true

# Comma-separated list of subreddits to monitor
REDDIT_SUBREDDITS=technology,artificial,MachineLearning,OpenAI

# Number of posts to fetch per subreddit
REDDIT_LIMIT=5

# Timeframe for Reddit posts: hot, new, top, rising
REDDIT_TIMEFRAME=hot
```

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone [repository-url]
   cd trend-finder
   ```

2. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

3. **Install Python dependencies (for Google Trends):**
   ```bash
   pip3 install -r requirements.txt
   ```

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run the application:**
   ```bash
   # Development mode with hot reloading
   npm run start

   # Build for production
   npm run build
   ```

## Using Docker

1. **Build the Docker image:**
   ```bash
   docker build -t trend-finder .
   ```

2. **Run the Docker container:**
   ```bash
   docker run -d -p 3000:3000 --env-file .env trend-finder
   ```

## Using Docker Compose

1. **Start the application with Docker Compose:**
   ```bash
   docker-compose up --build -d
   ```

2. **Stop the application with Docker Compose:**
   ```bash
   docker-compose down
   ```

## Project Structure

```
trend-finder/
├── src/
│   ├── controllers/         # Request handlers
│   │   └── cron.ts         # Main cron job handler
│   ├── services/           # Business logic
│   │   ├── python/         # Python services
│   │   │   └── google_trends.py  # Google Trends fetcher
│   │   ├── getCronSources.ts     # Source configuration
│   │   ├── scrapeSources.ts      # Multi-source scraper
│   │   ├── googleTrends.ts       # Google Trends TypeScript wrapper
│   │   ├── reddit.ts             # Reddit integration
│   │   ├── generateDraft.ts      # AI draft generation
│   │   └── sendDraft.ts          # Notification sender
│   └── index.ts            # Application entry point
├── .env.example            # Environment variables template
├── requirements.txt        # Python dependencies
├── package.json            # Node.js dependencies and scripts
└── tsconfig.json          # TypeScript configuration
```

## New Features Highlights

### 🔥 Google Trends Integration
- Automatically tracks what people are searching for on Google
- No API key required
- Configurable by geographic region (US, GB, CA, AU, etc.)
- Fetches top trending searches daily

### 🎯 Reddit Monitoring
- Monitor multiple subreddits for trending discussions
- No API key required for public subreddits
- Configurable timeframes (hot, new, top, rising)
- Filter by upvotes and comments to find the most engaging content

### Benefits
- **More comprehensive trend coverage**: Combines data from Twitter/X, websites, Google Trends, and Reddit
- **No additional API costs**: Google Trends and Reddit integrations are completely free
- **Easy configuration**: Simple environment variables to customize sources
- **AI-powered analysis**: All sources are analyzed together for comprehensive trend insights

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
