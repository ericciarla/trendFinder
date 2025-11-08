import dotenv from "dotenv";

dotenv.config();

export type SourceType = "url" | "reddit";

export type Source = {
  identifier: string;
  type?: SourceType;
  config?: {
    subreddit?: string;
    limit?: number;
    timeframe?: string;
  };
};

export async function getCronSources(): Promise<Source[]> {
  try {
    console.log("Fetching sources...");

    // Check for required API keys and feature flags
    const hasXApiKey = !!process.env.X_API_BEARER_TOKEN;
    const hasFirecrawlKey = !!process.env.FIRECRAWL_API_KEY;
    const enableReddit = process.env.ENABLE_REDDIT === "true";

    // Define sources based on available API keys
    const sources: Source[] = [
      // Firecrawl sources
      ...(hasFirecrawlKey
        ? [
            { identifier: "https://www.firecrawl.dev/blog", type: "url" as SourceType },
            { identifier: "https://openai.com/news/", type: "url" as SourceType },
            { identifier: "https://www.anthropic.com/news", type: "url" as SourceType },
            { identifier: "https://news.ycombinator.com/", type: "url" as SourceType },
            {
              identifier:
                "https://www.reuters.com/technology/artificial-intelligence/",
              type: "url" as SourceType,
            },
            { identifier: "https://simonwillison.net/", type: "url" as SourceType },
            { identifier: "https://buttondown.com/ainews/archive/", type: "url" as SourceType },
          ]
        : []),

      // Twitter/X sources
      ...(hasXApiKey ? [{ identifier: "https://x.com/skirano", type: "url" as SourceType }] : []),

      // Reddit sources
      ...(enableReddit
        ? [
            {
              identifier: "reddit_trending",
              type: "reddit" as SourceType,
              config: {
                subreddit: process.env.REDDIT_SUBREDDITS || "technology,artificial,MachineLearning,OpenAI",
                limit: parseInt(process.env.REDDIT_LIMIT || "5"),
                timeframe: process.env.REDDIT_TIMEFRAME || "hot",
              },
            },
          ]
        : []),
    ];

    // Return the full objects instead of mapping to strings
    return sources;
  } catch (error) {
    console.error(error);
    return [];
  }
}
